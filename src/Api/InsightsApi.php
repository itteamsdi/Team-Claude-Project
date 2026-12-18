<?php
declare(strict_types=1);

namespace SdiHr\Api;

use SdiHr\Access;
use SdiHr\ApiError;
use SdiHr\Db;
use SdiHr\Input;

/**
 * Company-wide 1-2-1 summary across all signed-off (Complete) reviews: totals and averages,
 * plus one line per person (name, latest review date and scores) so the CEO can see who needs attention.
 * Who may see it is decided by Access::canSeeCompanySummary (the CEO only, agreed 18 Dec 2026).
 * Individual answers and comments are never returned; open 1-2-1 History for those.
 *
 * Scores use the same rules as the review summary screen:
 *  - Overall rating: the average of the section star ratings (1-5) plus the KPI rating.
 *  - Wellbeing index: the average of the five Check-in & Wellbeing answers
 *    (Not great / Struggling = 1, OK / Good = 2, Good / Great = 3).
 *  - Happiness / Energy: the mood picked most often across the review's sections.
 */
final class InsightsApi
{
    /** A person's picture counts as current if their latest signed-off review is this recent. */
    private const CURRENT_MONTHS = 6;

    public static function companySummary(array $me, Input $in): array
    {
        if (!Access::canSeeCompanySummary($me)) {
            throw new ApiError('The company summary is only available to the CEO.', 403);
        }
        $depts = [];
        $members = [];
        $reviewable = 0; // people with a line manager, so someone can hold a 1-2-1 with them
        foreach (Db::all('SELECT email, full_name, job_title, department, manager_email FROM org_members') as $r) {
            $d = trim((string) ($r['department'] ?? ''));
            $depts[$r['email']] = $d !== '' ? $d : 'No department';
            $members[strtolower((string) $r['email'])] = $r;
            if (trim((string) ($r['manager_email'] ?? '')) !== '') {
                $reviewable++;
            }
        }
        $rows = Db::all(
            "SELECT employee_email, review_date, completed_at, state FROM reviews WHERE status = 'Complete' ORDER BY completed_at"
        );

        $reviews = [];
        foreach ($rows as $r) {
            $state = json_decode((string) $r['state'], true);
            $st = is_array($state) ? $state : [];
            $date = self::reviewDate($st, $r);
            $reviews[] = ['email' => $r['employee_email'], 'date' => $date] + self::scores($st);
        }

        // Latest signed-off review per person: the "how are we doing now" picture.
        $latest = [];
        foreach ($reviews as $rv) {
            if (!isset($latest[$rv['email']]) || $rv['date'] >= $latest[$rv['email']]['date']) {
                $latest[$rv['email']] = $rv;
            }
        }
        $cutoff = gmdate('Y-m-d', strtotime('-' . self::CURRENT_MONTHS . ' months'));
        $currentPeople = 0;
        foreach ($latest as $rv) {
            if ($rv['date'] >= $cutoff) {
                $currentPeople++;
            }
        }

        $byDept = [];
        foreach ($latest as $email => $rv) {
            $byDept[$depts[$email] ?? 'Not in the team now'][] = $rv;
        }
        $deptOut = [];
        foreach ($byDept as $name => $list) {
            $deptOut[] = ['department' => (string) $name, 'people' => count($list)] + self::aggregate($list);
        }
        usort($deptOut, static fn ($a, $b) => strcmp($a['department'], $b['department']));

        $byQuarter = [];
        foreach ($reviews as $rv) {
            if ($rv['date'] !== '') {
                $byQuarter[self::quarter($rv['date'])][] = $rv;
            }
        }
        ksort($byQuarter);
        $quarterOut = [];
        foreach ($byQuarter as $q => $list) {
            $quarterOut[] = ['quarter' => (string) $q, 'reviews' => count($list)] + self::aggregate($list);
        }

        // One line per person: everyone who has a line manager, plus anyone else with a signed-off review.
        $counts = [];
        foreach ($reviews as $rv) {
            $k = strtolower((string) $rv['email']);
            $counts[$k] = ($counts[$k] ?? 0) + 1;
        }
        $latestByKey = [];
        foreach ($latest as $email => $rv) {
            $latestByKey[strtolower((string) $email)] = $rv;
        }
        $people = [];
        foreach ($members as $k => $m) {
            if (trim((string) ($m['manager_email'] ?? '')) === '' && !isset($latestByKey[$k])) {
                continue; // e.g. the CEO, who has no 1-2-1s
            }
            $people[$k] = $m;
        }
        foreach ($latestByKey as $k => $rv) {
            $people[$k] ??= ['email' => $rv['email'], 'full_name' => '', 'job_title' => '', 'department' => '', 'manager_email' => ''];
        }
        $peopleOut = [];
        foreach ($people as $k => $m) {
            $rv = $latestByKey[$k] ?? null;
            $mgr = strtolower(trim((string) ($m['manager_email'] ?? '')));
            $mgrName = $mgr !== '' ? trim((string) ($members[$mgr]['full_name'] ?? '')) : '';
            $peopleOut[] = [
                'email' => (string) $m['email'],
                'name' => trim((string) ($m['full_name'] ?? '')) !== '' ? trim((string) $m['full_name']) : (string) $m['email'],
                'job_title' => trim((string) ($m['job_title'] ?? '')),
                'department' => trim((string) ($m['department'] ?? '')) !== '' ? trim((string) $m['department']) : (isset($members[$k]) ? 'No department' : 'Not in the team now'),
                'manager' => $mgrName !== '' ? $mgrName : ($mgr !== '' ? $mgr : ''),
                'reviews' => $counts[$k] ?? 0,
                'latest_date' => $rv['date'] ?? null,
                'current' => $rv !== null && $rv['date'] >= $cutoff,
                'overall' => $rv !== null && $rv['overall'] !== null ? round($rv['overall'], 2) : null,
                'wellbeing' => $rv !== null && $rv['wellbeing'] !== null ? round($rv['wellbeing'], 2) : null,
                'moods' => $rv['moods'] ?? ['happy' => null, 'energy' => null],
            ];
        }
        usort($peopleOut, static fn ($a, $b) => strcasecmp($a['name'], $b['name']));

        return [
            'people' => $peopleOut,
            'team_size' => $reviewable,
            'reviews_total' => count($reviews),
            'people_reviewed' => count($latest),
            'people_current' => $currentPeople,
            'current_months' => self::CURRENT_MONTHS,
            'latest' => ['people' => count($latest)] + self::aggregate(array_values($latest)),
            'by_department' => $deptOut,
            'by_quarter' => $quarterOut,
        ];
    }

    /** The date the review was agreed, else its review date, else when it was completed (Y-m-d). */
    private static function reviewDate(array $st, array $r): string
    {
        foreach ([$st['signoff']['dateAgreed'] ?? null, $r['review_date'] ?? null, $r['completed_at'] ?? null] as $v) {
            if (is_string($v) && preg_match('/^\d{4}-\d{2}-\d{2}/', $v)) {
                return substr($v, 0, 10);
            }
        }
        return '';
    }

    private static function quarter(string $ymd): string
    {
        return substr($ymd, 0, 4) . ' Q' . (intdiv((int) substr($ymd, 5, 2) - 1, 3) + 1);
    }

    /** @return array{overall:?float,wellbeing:?float,sections:array<string,int>,moods:array<string,?string>} */
    private static function scores(array $st): array
    {
        $ratings = is_array($st['ratings'] ?? null) ? $st['ratings'] : [];
        $sections = [];
        foreach ($ratings as $k => $v) {
            $stars = is_array($v) ? (int) ($v['stars'] ?? 0) : 0;
            if ($stars >= 1 && $stars <= 5 && (is_int($k) || ctype_digit((string) $k) || $k === 'kpi')) {
                $sections[(string) $k] = $stars;
            }
        }
        $overall = $sections !== [] ? array_sum($sections) / count($sections) : null;

        $q = is_array($st['qratings'] ?? null) ? $st['qratings'] : [];
        $wv = [];
        $wellbeingScore = ['struggling' => 1, 'good' => 2, 'great' => 3];
        for ($i = 0; $i < 5; $i++) {
            $answer = $q['0_' . $i] ?? null;
            if (is_string($answer) && isset($wellbeingScore[$answer])) {
                $wv[] = $wellbeingScore[$answer];
            }
        }
        $wellbeing = $wv !== [] ? array_sum($wv) / count($wv) : null;

        $wb = is_array($st['wb'] ?? null) ? $st['wb'] : [];
        $moods = [];
        foreach (['happy', 'energy'] as $id) {
            $c = ['struggling' => 0, 'good' => 0, 'great' => 0];
            foreach ($wb as $key => $v) {
                if (is_string($key) && str_starts_with($key, $id . '_') && is_numeric($v)) {
                    $m = [1 => 'struggling', 3 => 'good', 5 => 'great'][(int) $v] ?? null;
                    if ($m !== null) {
                        $c[$m]++;
                    }
                }
            }
            $total = array_sum($c);
            $moods[$id] = $total === 0 ? null
                : ($c['great'] >= $c['good'] && $c['great'] >= $c['struggling'] ? 'great' : ($c['good'] >= $c['struggling'] ? 'good' : 'struggling'));
        }
        return ['overall' => $overall, 'wellbeing' => $wellbeing, 'sections' => $sections, 'moods' => $moods];
    }

    /** Averages and counts across a list of scored reviews. */
    private static function aggregate(array $list): array
    {
        $avg = static function (array $vals): ?float {
            $vals = array_values(array_filter($vals, static fn ($v) => $v !== null));
            return $vals === [] ? null : round(array_sum($vals) / count($vals), 2);
        };
        $sections = [];
        foreach ($list as $rv) {
            foreach ($rv['sections'] as $k => $stars) {
                $sections[$k][] = $stars;
            }
        }
        $sectionOut = [];
        foreach ($sections as $k => $vals) {
            $sectionOut[(string) $k] = ['avg' => $avg($vals), 'n' => count($vals)];
        }
        $bands = ['low' => 0, 'moderate' => 0, 'good' => 0];
        $moods = ['happy' => ['struggling' => 0, 'good' => 0, 'great' => 0], 'energy' => ['struggling' => 0, 'good' => 0, 'great' => 0]];
        foreach ($list as $rv) {
            if ($rv['wellbeing'] !== null) {
                $bands[$rv['wellbeing'] < 1.5 ? 'low' : ($rv['wellbeing'] < 2.5 ? 'moderate' : 'good')]++;
            }
            foreach ($rv['moods'] as $id => $m) {
                if ($m !== null) {
                    $moods[$id][$m]++;
                }
            }
        }
        return [
            'overall' => $avg(array_column($list, 'overall')),
            'wellbeing' => $avg(array_column($list, 'wellbeing')),
            'wellbeing_bands' => $bands,
            'sections' => $sectionOut === [] ? new \stdClass() : $sectionOut,
            'moods' => $moods,
        ];
    }
}

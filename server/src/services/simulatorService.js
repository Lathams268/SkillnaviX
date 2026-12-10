import { config } from '../config.js';
import { query } from '../db/index.js';
import { getUserSkillScores } from './skillService.js';
import { DEFAULT_MATCH_THRESHOLD, SKILL_PROFICIENCY_THRESHOLD } from './jobService.js';

function computeWeightedMatch(requirements, scoreMap, proficiencyThreshold = SKILL_PROFICIENCY_THRESHOLD) {
  if (!requirements || requirements.length === 0) {
    return { matchPercentage: 0, matchedCount: 0, requiredCount: 0, avgScore: 0 };
  }
  let matchedCount = 0;
  let scoreSum = 0;
  for (const req of requirements) {
    const score = scoreMap.get(req.skillId) ?? 0;
    scoreSum += score;
    const threshold = req.requiredScore ?? proficiencyThreshold;
    if (score >= threshold) {
      matchedCount += 1;
    }
  }
  const matchPercentage = Math.round((matchedCount / requirements.length) * 100);
  const avgScore = Math.round(scoreSum / requirements.length);
  return { matchPercentage, matchedCount, requiredCount: requirements.length, avgScore };
}

/**
 * Pure What-If Simulation: recalculates match % across all target roles,
 * curated company roles, and active job/internship listings without mutating DB.
 */
export async function runWhatIfSimulation(userId, adjustments = []) {
  const matchGate = config.jobMatchThreshold || DEFAULT_MATCH_THRESHOLD;
  const studentSkills = await getUserSkillScores(userId);

  const baselineMap = new Map(studentSkills.map((s) => [s.skillId, Number(s.score || 0)]));
  const simulatedMap = new Map(baselineMap);
  const skillMetaById = new Map(studentSkills.map((s) => [s.skillId, s]));

  const appliedAdjustments = [];
  for (const adj of Array.isArray(adjustments) ? adjustments : []) {
    const sId = Number(adj.skillId);
    const targetScore = Math.max(0, Math.min(100, Math.round(Number(adj.targetScore))));
    if (!skillMetaById.has(sId) || !Number.isFinite(targetScore)) continue;
    const beforeScore = baselineMap.get(sId) ?? 0;
    simulatedMap.set(sId, targetScore);
    appliedAdjustments.push({
      skillId: sId,
      skillSlug: skillMetaById.get(sId).slug,
      skillName: skillMetaById.get(sId).name,
      beforeScore,
      targetScore,
      delta: targetScore - beforeScore
    });
  }

  // 1. Target Roles (Phase 2)
  const targetRolesRes = await query(
    `SELECT id, slug, name, description FROM target_roles ORDER BY id ASC`
  );
  const roleReqsRes = await query(
    `SELECT target_role_id, skill_id, required_score FROM role_skill_requirements`
  );
  const reqsByTargetRole = new Map();
  for (const r of roleReqsRes.rows) {
    if (!reqsByTargetRole.has(r.target_role_id)) reqsByTargetRole.set(r.target_role_id, []);
    reqsByTargetRole.get(r.target_role_id).push({
      skillId: r.skill_id,
      requiredScore: SKILL_PROFICIENCY_THRESHOLD
    });
  }

  const targetRoles = targetRolesRes.rows.map((role) => {
    const reqs = reqsByTargetRole.get(role.id) || [];
    const before = computeWeightedMatch(reqs, baselineMap, SKILL_PROFICIENCY_THRESHOLD);
    const after = computeWeightedMatch(reqs, simulatedMap, SKILL_PROFICIENCY_THRESHOLD);
    const unlocked = before.matchPercentage < matchGate && after.matchPercentage >= matchGate;
    return {
      id: role.id,
      slug: role.slug,
      name: role.name,
      requiredCount: before.requiredCount,
      beforeMatchPercentage: before.matchPercentage,
      afterMatchPercentage: after.matchPercentage,
      deltaPercentage: after.matchPercentage - before.matchPercentage,
      beforeAvgScore: before.avgScore,
      afterAvgScore: after.avgScore,
      wasReady: before.matchPercentage >= matchGate,
      isReadyNow: after.matchPercentage >= matchGate,
      unlocked
    };
  });

  // 2. Curated Companies & Roles (Phase 3)
  const compRolesRes = await query(
    `SELECT cr.id, cr.title, cr.min_avg_score, c.id AS company_id, c.name AS company_name, c.industry
     FROM company_roles cr
     JOIN companies c ON c.id = cr.company_id
     ORDER BY c.id ASC, cr.id ASC`
  );
  const compSkillsRes = await query(
    `SELECT company_role_id, skill_id, required_score FROM company_role_skills`
  );
  const reqsByCompRole = new Map();
  for (const r of compSkillsRes.rows) {
    if (!reqsByCompRole.has(r.company_role_id)) reqsByCompRole.set(r.company_role_id, []);
    reqsByCompRole.get(r.company_role_id).push({
      skillId: r.skill_id,
      requiredScore: SKILL_PROFICIENCY_THRESHOLD
    });
  }

  const companyRoles = compRolesRes.rows.map((cr) => {
    const reqs = reqsByCompRole.get(cr.id) || [];
    const before = computeWeightedMatch(reqs, baselineMap, SKILL_PROFICIENCY_THRESHOLD);
    const after = computeWeightedMatch(reqs, simulatedMap, SKILL_PROFICIENCY_THRESHOLD);
    const wasUnlocked = before.matchPercentage >= matchGate || before.avgScore >= cr.min_avg_score;
    const isUnlockedNow = after.matchPercentage >= matchGate || after.avgScore >= cr.min_avg_score;
    return {
      companyRoleId: cr.id,
      companyId: cr.company_id,
      companyName: cr.company_name,
      industry: cr.industry,
      roleTitle: cr.title,
      minAvgScore: cr.min_avg_score,
      beforeMatchPercentage: before.matchPercentage,
      afterMatchPercentage: after.matchPercentage,
      deltaPercentage: after.matchPercentage - before.matchPercentage,
      beforeAvgScore: before.avgScore,
      afterAvgScore: after.avgScore,
      wasUnlocked,
      isUnlockedNow,
      unlocked: !wasUnlocked && isUnlockedNow
    };
  });

  // 3. Active Job & Internship Listings (Phase 4)
  const listingsRes = await query(
    `SELECT id, company_name, title, listing_type, location, source, apply_url
     FROM job_listings
     WHERE is_active = TRUE
     ORDER BY id ASC`
  );
  const listingSkillsRes = await query(
    `SELECT job_listing_id, skill_id FROM job_listing_skills`
  );
  const reqsByListing = new Map();
  for (const r of listingSkillsRes.rows) {
    if (!reqsByListing.has(r.job_listing_id)) reqsByListing.set(r.job_listing_id, []);
    reqsByListing.get(r.job_listing_id).push({
      skillId: r.skill_id,
      requiredScore: SKILL_PROFICIENCY_THRESHOLD
    });
  }

  const jobListings = listingsRes.rows.map((jl) => {
    const reqs = reqsByListing.get(jl.id) || [];
    const before = computeWeightedMatch(reqs, baselineMap, SKILL_PROFICIENCY_THRESHOLD);
    const after = computeWeightedMatch(reqs, simulatedMap, SKILL_PROFICIENCY_THRESHOLD);
    const wasUnlocked = before.matchPercentage >= matchGate;
    const isUnlockedNow = after.matchPercentage >= matchGate;
    return {
      id: jl.id,
      companyName: jl.company_name,
      title: jl.title,
      listingType: jl.listing_type,
      location: jl.location,
      source: jl.source,
      applyUrl: jl.apply_url,
      beforeMatchPercentage: before.matchPercentage,
      afterMatchPercentage: after.matchPercentage,
      deltaPercentage: after.matchPercentage - before.matchPercentage,
      wasUnlocked,
      isUnlockedNow,
      unlocked: !wasUnlocked && isUnlockedNow
    };
  });

  // Sort unlocked & improved items to the top
  const sortImpact = (a, b) => {
    if (a.unlocked !== b.unlocked) return a.unlocked ? -1 : 1;
    if (b.deltaPercentage !== a.deltaPercentage) return b.deltaPercentage - a.deltaPercentage;
    return b.afterMatchPercentage - a.afterMatchPercentage;
  };
  targetRoles.sort(sortImpact);
  companyRoles.sort(sortImpact);
  jobListings.sort(sortImpact);

  return {
    matchGatePercentage: matchGate,
    proficiencyThreshold: SKILL_PROFICIENCY_THRESHOLD,
    skills: studentSkills,
    appliedAdjustments,
    summary: {
      unlockedTargetRolesCount: targetRoles.filter((r) => r.unlocked).length,
      unlockedCompanyRolesCount: companyRoles.filter((c) => c.unlocked).length,
      unlockedJobListingsCount: jobListings.filter((j) => j.unlocked).length,
      totalUnlockedOpportunities:
        companyRoles.filter((c) => c.unlocked).length +
        jobListings.filter((j) => j.unlocked).length
    },
    targetRoles,
    companyRoles,
    jobListings
  };
}

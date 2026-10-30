// Public display rules do not remove source records from data/site.json.
export function isPublicationVisible(publication, policy = {}) {
  if (policy.minimumYear && (!publication.year || publication.year < policy.minimumYear)) return false;
  return publication.type !== 'conference' || !(policy.excludedConferenceSeries || []).includes(publication.conferenceSeries);
}

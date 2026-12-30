# ExtractIQ Security Specification & Rules Architecture

## 1. Data Invariants
- Leads must have an ID, valid firstName, lastName, jobTitle, company, and linkedinUrl containing 'linkedin.com/in/'.
- Presets must contain valid name, jobTitles, and industries.
- Lineage records are immutable append-only audit entries.
- Reads are permitted for authenticated or authorized sessions to enable real-time collaboration across team members.
- Modifying or deleting leads requires appropriate roles (admin or analyst for edits, admin for deletes).

## 2. Dirty Dozen Test Payloads
1. Null/Empty ID payload on /leads/
2. Oversized payload with 500KB fake strings
3. Lead with missing company field
4. Lead with invalid LinkedIn URL lacking 'linkedin.com/in/'
5. Lead with negative qualityScore (< 0)
6. Lead with out-of-bounds qualityScore (> 100)
7. Preset with empty name
8. Lineage record with missing timestamp
9. Injection attack on document path ID with special symbols
10. Anonymous unauthenticated lead purge attempt
11. Mutation of immutable fields (e.g., extractedAt timestamp altered)
12. Blank payload with unrecognized schema fields

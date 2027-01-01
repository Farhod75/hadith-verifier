# Changelog

Format: QA_STANDARDS_AGENT_RULES.md section 4.4. Started 2027-01-01; earlier changes are in `git log` and `fix_patterns.md`.

## [Unreleased]
### Fixed
- P540: tag names on the Search tab are shown in Russian, Uzbek (both scripts) and Tajik; Arabic and English keep the English tag
- P539: the auto-fix agent starts again when CI tests fail on main, reads the job log, and suggests small edits as a branch + PR
- P537: "Popular::" before the tags on the Search tab, one colon now in every language (reported by Osama, Google Play closed test)

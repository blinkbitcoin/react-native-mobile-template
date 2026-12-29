# Ruby toolchain for release automation. Ruby itself is pinned in .mise.toml
# (3.3); everything below is installed with `bundle install` into vendor/bundle.
#
# - fastlane drives the store lanes in fastlane/ (see docs/release-runbook.md)
# - cocoapods is what `pod install` resolves to for the iOS project that
#   `expo prebuild` generates; shared-workflows' scripts/native/pods.sh
#   runs `bundle exec pod install` whenever a Gemfile is present.
source 'https://rubygems.org'

gem 'cocoapods', '~> 1.16'
gem 'fastlane', '~> 2.238'

# A plain path, not fastlane's own two-line snippet: Dependabot reads this file
# without running it and stops at a variable.
eval_gemfile 'fastlane/Pluginfile'

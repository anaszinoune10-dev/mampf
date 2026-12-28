Pod::Spec.new do |s|
  s.name           = 'MampfNative'
  s.version        = '1.0.0'
  s.summary        = 'Sprache, Mitteilungen, Apple Health und Widget für Mampf'
  s.description    = s.summary
  s.author         = 'Mampf'
  s.homepage       = 'https://github.com/anaszinoune10-dev/mampf'
  s.license        = 'UNLICENSED'
  s.platforms      = { :ios => '16.4' }
  s.swift_version  = '5.9'
  s.source         = { git: '' }
  s.static_framework = true
  s.dependency 'ExpoModulesCore'
  s.frameworks = 'HealthKit', 'Speech', 'AVFoundation', 'UserNotifications', 'WidgetKit'
  s.source_files   = '**/*.swift'
  s.pod_target_xcconfig = { 'DEFINES_MODULE' => 'YES' }
end

Pod::Spec.new do |s|
  s.name           = 'MampfAppleAi'
  s.version        = '1.0.0'
  s.summary        = 'Kostenlose KI auf dem iPhone (Apple Foundation Models) für Mampf'
  s.description    = s.summary
  s.author         = 'Mampf'
  s.homepage       = 'https://github.com/anaszinoune10-dev/mampf'
  s.license        = 'UNLICENSED'
  s.platforms      = { :ios => '16.4' }
  s.swift_version  = '5.9'
  s.source         = { git: '' }
  s.static_framework = true
  s.dependency 'ExpoModulesCore'
  s.weak_frameworks = 'FoundationModels'
  s.source_files   = '**/*.swift'
  s.pod_target_xcconfig = { 'DEFINES_MODULE' => 'YES' }
end

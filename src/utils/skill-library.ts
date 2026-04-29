export interface SkillConfigItem {
  key: string
  value: string
  descriptionKey: string
}

export interface SkillDefinition {
  id: string
  icon: string
  nameKey: string
  summaryKey: string
  categoryKey: string
  stageKey: string
  inputKey: string
  outputKey: string
  coverageKeys: string[]
  config: SkillConfigItem[]
  builtin: boolean
  configurable: boolean
  supportsVulnerabilityDb?: boolean
}

export const skillLibrary: SkillDefinition[] = [
  {
    id: 'basic-info',
    icon: 'BI',
    nameKey: 'skills.items.basicInfo.name',
    summaryKey: 'skills.items.basicInfo.summary',
    categoryKey: 'skills.categories.metadata',
    stageKey: 'skills.stages.intake',
    inputKey: 'skills.inputs.taskMetadata',
    outputKey: 'skills.outputs.baselineFindings',
    coverageKeys: [
      'skills.items.basicInfo.coverage.release',
      'skills.items.basicInfo.coverage.debuggable',
      'skills.items.basicInfo.coverage.applicationId',
    ],
    config: [
      {
        key: 'requireReleaseBuild',
        value: 'true',
        descriptionKey: 'skills.items.basicInfo.config.requireReleaseBuild',
      },
      {
        key: 'blockOnDebuggable',
        value: 'true',
        descriptionKey: 'skills.items.basicInfo.config.blockOnDebuggable',
      },
      {
        key: 'applicationId',
        value: 'required',
        descriptionKey: 'skills.items.basicInfo.config.applicationId',
      },
    ],
    builtin: true,
    configurable: true,
  },
  {
    id: 'manifest-security',
    icon: 'MF',
    nameKey: 'skills.items.manifest.name',
    summaryKey: 'skills.items.manifest.summary',
    categoryKey: 'skills.categories.manifest',
    stageKey: 'skills.stages.metadata',
    inputKey: 'skills.inputs.manifestMetadata',
    outputKey: 'skills.outputs.policyFindings',
    coverageKeys: [
      'skills.items.manifest.coverage.permissions',
      'skills.items.manifest.coverage.allowBackup',
      'skills.items.manifest.coverage.cleartext',
    ],
    config: [
      {
        key: 'blockedPermissions',
        value: 'config.scanner.manifest.blockedPermissions',
        descriptionKey: 'skills.items.manifest.config.blockedPermissions',
      },
      {
        key: 'warnPermissions',
        value: 'config.scanner.manifest.warnPermissions',
        descriptionKey: 'skills.items.manifest.config.warnPermissions',
      },
      {
        key: 'manifestFlags',
        value: 'allowBackup / usesCleartextTraffic',
        descriptionKey: 'skills.items.manifest.config.manifestFlags',
      },
    ],
    builtin: true,
    configurable: true,
  },
  {
    id: 'artifact-baseline',
    icon: 'AR',
    nameKey: 'skills.items.artifact.name',
    summaryKey: 'skills.items.artifact.summary',
    categoryKey: 'skills.categories.artifact',
    stageKey: 'skills.stages.metadata',
    inputKey: 'skills.inputs.buildArtifact',
    outputKey: 'skills.outputs.baselineFindings',
    coverageKeys: [
      'skills.items.artifact.coverage.artifactType',
      'skills.items.artifact.coverage.buildId',
      'skills.items.artifact.coverage.projectLink',
    ],
    config: [
      {
        key: 'allowedTypes',
        value: 'apk, aab, source',
        descriptionKey: 'skills.items.artifact.config.allowedTypes',
      },
      {
        key: 'buildId',
        value: 'required',
        descriptionKey: 'skills.items.artifact.config.buildId',
      },
      {
        key: 'projectId',
        value: 'required',
        descriptionKey: 'skills.items.artifact.config.projectId',
      },
    ],
    builtin: true,
    configurable: true,
  },
  {
    id: 'white-box',
    icon: 'WB',
    nameKey: 'skills.items.whiteBox.name',
    summaryKey: 'skills.items.whiteBox.summary',
    categoryKey: 'skills.categories.whiteBox',
    stageKey: 'skills.stages.repository',
    inputKey: 'skills.inputs.repositorySandbox',
    outputKey: 'skills.outputs.sourceFindings',
    coverageKeys: [
      'skills.items.whiteBox.coverage.privateKey',
      'skills.items.whiteBox.coverage.credentials',
      'skills.items.whiteBox.coverage.runtime',
    ],
    config: [
      {
        key: 'repositoryPath',
        value: 'task.extras.repositoryPath',
        descriptionKey: 'skills.items.whiteBox.config.repositoryPath',
      },
      {
        key: 'skipDirs',
        value: '.git, node_modules, build, dist, vendor',
        descriptionKey: 'skills.items.whiteBox.config.skipDirs',
      },
      {
        key: 'patterns',
        value: 'private-key / credential / webview / runtime.exec',
        descriptionKey: 'skills.items.whiteBox.config.patterns',
      },
    ],
    builtin: true,
    configurable: true,
  },
  {
    id: 'third-party-sdk',
    icon: 'SDK',
    nameKey: 'skills.items.sdk.name',
    summaryKey: 'skills.items.sdk.summary',
    categoryKey: 'skills.categories.dependency',
    stageKey: 'skills.stages.dependency',
    inputKey: 'skills.inputs.dependencyTree',
    outputKey: 'skills.outputs.sdkInventory',
    coverageKeys: [
      'skills.items.sdk.coverage.identify',
      'skills.items.sdk.coverage.version',
      'skills.items.sdk.coverage.classify',
    ],
    config: [
      {
        key: 'dependencyTree',
        value: 'task.extras.gradleDependencyTree',
        descriptionKey: 'skills.items.sdk.config.dependencyTree',
      },
      {
        key: 'matchingEngine',
        value: 'known SDK coordinate matcher',
        descriptionKey: 'skills.items.sdk.config.matchingEngine',
      },
      {
        key: 'outputMode',
        value: 'sdkName / version / coordinate / type',
        descriptionKey: 'skills.items.sdk.config.outputMode',
      },
    ],
    builtin: true,
    configurable: true,
  },
  {
    id: 'supply-chain-vulnerability',
    icon: 'SC',
    nameKey: 'skills.items.supplyChain.name',
    summaryKey: 'skills.items.supplyChain.summary',
    categoryKey: 'skills.categories.dependency',
    stageKey: 'skills.stages.dependency',
    inputKey: 'skills.inputs.dependencyTree',
    outputKey: 'skills.outputs.vulnerabilityFindings',
    coverageKeys: [
      'skills.items.supplyChain.coverage.match',
      'skills.items.supplyChain.coverage.severity',
      'skills.items.supplyChain.coverage.fixedVersion',
    ],
    config: [
      {
        key: 'vulnerabilityRepo',
        value: 'console.vulnerabilityDatabase',
        descriptionKey: 'skills.items.supplyChain.config.vulnerabilityRepo',
      },
      {
        key: 'versionRange',
        value: 'coordinate + version matcher',
        descriptionKey: 'skills.items.supplyChain.config.versionRange',
      },
      {
        key: 'decisionThreshold',
        value: 'critical/high => block, medium/low => warn',
        descriptionKey: 'skills.items.supplyChain.config.decisionThreshold',
      },
    ],
    builtin: true,
    configurable: true,
    supportsVulnerabilityDb: true,
  },
]

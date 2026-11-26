export const mockFindings = [
  {
    id: 'finding-001', title: 'S3 bucket allows public access', severity: 'critical', service: 'S3',
    resourceType: 'AWS::S3::Bucket', resourceId: 'demo-public-assets', region: 'eu-west-1', status: 'active',
    summary: 'The sample bucket policy permits access without authentication.',
    recommendation: 'Restrict access to intended principals and block public access.', firstSeen: '2026-11-20', ruleId: 'S3_PUBLIC_ACCESS_DEMO',
  },
  {
    id: 'finding-002', title: 'Security group permits broad SSH access', severity: 'high', service: 'EC2',
    resourceType: 'AWS::EC2::SecurityGroup', resourceId: 'sg-demo-ssh', region: 'eu-west-1', status: 'active',
    summary: 'A sample inbound rule allows SSH from any IPv4 address.',
    recommendation: 'Limit SSH to a trusted network or use a managed access method.', firstSeen: '2026-11-19', ruleId: 'EC2_SSH_OPEN_DEMO',
  },
  {
    id: 'finding-003', title: 'EBS volume is not encrypted', severity: 'high', service: 'EBS',
    resourceType: 'AWS::EC2::Volume', resourceId: 'vol-demo-042', region: 'eu-west-1', status: 'active',
    summary: 'The sample storage volume is configured without encryption at rest.',
    recommendation: 'Use encrypted volumes and review the handling of existing data.', firstSeen: '2026-11-18', ruleId: 'EBS_ENCRYPTION_DEMO',
  },
  {
    id: 'finding-004', title: 'CloudTrail log file validation is disabled', severity: 'medium', service: 'CloudTrail',
    resourceType: 'AWS::CloudTrail::Trail', resourceId: 'demo-audit-trail', region: 'eu-west-1', status: 'active',
    summary: 'The sample trail does not validate the integrity of delivered log files.',
    recommendation: 'Enable log file validation for the trail.', firstSeen: '2026-11-17', ruleId: 'CLOUDTRAIL_VALIDATION_DEMO',
  },
  {
    id: 'finding-005', title: 'IAM password policy allows short passwords', severity: 'medium', service: 'IAM',
    resourceType: 'AWS::IAM::AccountPasswordPolicy', resourceId: 'demo-account-policy', region: 'global', status: 'active',
    summary: 'The sample password policy has a minimum length below the recommended baseline.',
    recommendation: 'Set and communicate a stronger minimum password length.', firstSeen: '2026-11-16', ruleId: 'IAM_PASSWORD_LENGTH_DEMO',
  },
  {
    id: 'finding-006', title: 'RDS instance has no deletion protection', severity: 'low', service: 'RDS',
    resourceType: 'AWS::RDS::DBInstance', resourceId: 'demo-catalog-db', region: 'eu-central-1', status: 'active',
    summary: 'The sample database does not have deletion protection enabled.',
    recommendation: 'Enable deletion protection for production-like databases.', firstSeen: '2026-11-15', ruleId: 'RDS_DELETE_PROTECTION_DEMO',
  },
  {
    id: 'finding-007', title: 'Default VPC is present', severity: 'low', service: 'VPC',
    resourceType: 'AWS::EC2::VPC', resourceId: 'vpc-demo-default', region: 'eu-west-1', status: 'active',
    summary: 'A default VPC exists in this fictional demo account.',
    recommendation: 'Review whether the default VPC is needed for your intended setup.', firstSeen: '2026-11-14', ruleId: 'VPC_DEFAULT_DEMO',
  },
  {
    id: 'finding-008', title: 'Demo scan completed', severity: 'informational', service: 'Scanner',
    resourceType: 'Demo::Scan', resourceId: 'demo-scan-001', region: 'global', status: 'active',
    summary: 'This sample record demonstrates an informational result.',
    recommendation: 'No action required.', firstSeen: '2026-11-20', ruleId: 'SCAN_COMPLETE_DEMO',
  },
];

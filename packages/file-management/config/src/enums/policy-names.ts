export const FileManagementPolicyNames = {
  DirectoryDescriptor: 'FileManagement.DirectoryDescriptor',
  DirectoryDescriptorCreate: 'FileManagement.DirectoryDescriptor.Create',
  DirectoryDescriptorUpdate: 'FileManagement.DirectoryDescriptor.Update',
  DirectoryDescriptorDelete: 'FileManagement.DirectoryDescriptor.Delete',
  DirectoryDescriptorManagePermissions: 'FileManagement.DirectoryDescriptor.ManagePermissions',
  FileDescriptor: 'FileManagement.FileDescriptor',
  FileDescriptorCreate: 'FileManagement.FileDescriptor.Create',
  FileDescriptorUpdate: 'FileManagement.FileDescriptor.Update',
  FileDescriptorDelete: 'FileManagement.FileDescriptor.Delete',
  FileDescriptorManagePermissions: 'FileManagement.FileDescriptor.ManagePermissions',
  FileDescriptorShare: 'FileManagement.FileDescriptor.Share',
} as const;
export type FileManagementPolicyName =
  (typeof FileManagementPolicyNames)[keyof typeof FileManagementPolicyNames];

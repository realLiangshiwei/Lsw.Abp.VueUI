import type {
  EntityDto,
  ExtensibleAuditedEntityDto,
  ExtensibleFullAuditedEntityDto,
  ExtensibleObject,
  PagedAndSortedResultRequestDto,
} from '@lsw-abpvue/core';

export interface CreateFaqGroupDto extends ExtensibleObject {
  name: string;
}

export interface CreateFaqQuestionDto extends ExtensibleObject {
  sectionId: string;
  title: string;
  text: string;
  order?: number | undefined;
}

export interface CreateFaqSectionDto extends ExtensibleObject {
  groupId: string;
  name: string;
  order?: number | undefined;
}

export interface FaqGroupDto extends ExtensibleAuditedEntityDto<string> {
  name?: string | undefined;
}

export interface FaqGroupListFilterDto extends PagedAndSortedResultRequestDto {
  filter?: string | undefined;
  name?: string | undefined;
}

export interface FaqGroupWithSectionCountDto extends EntityDto<string> {
  name?: string | undefined;
  sectionCount: number;
  creationTime: string;
}

export interface FaqQuestionDto extends ExtensibleFullAuditedEntityDto<string> {
  sectionId: string;
  title?: string | undefined;
  text?: string | undefined;
  order: number;
}

export interface FaqQuestionListFilterDto extends PagedAndSortedResultRequestDto {
  sectionId?: string | undefined;
  filter?: string | undefined;
}

export interface FaqSectionDto extends ExtensibleFullAuditedEntityDto<string> {
  groupId: string;
  name?: string | undefined;
  order: number;
}

export interface FaqSectionListFilterDto extends PagedAndSortedResultRequestDto {
  filter?: string | undefined;
  groupId?: string | null | undefined;
}

export interface FaqSectionWithQuestionCountDto extends EntityDto<string> {
  groupId: string;
  name?: string | undefined;
  groupName?: string | undefined;
  order: number;
  questionCount: number;
  creationTime: string;
}

export interface UpdateFaqGroupDto extends ExtensibleObject {
  name: string;
}

export interface UpdateFaqQuestionDto extends ExtensibleObject {
  title: string;
  text: string;
  order?: number | undefined;
}

export interface UpdateFaqSectionDto extends ExtensibleObject {
  groupId: string;
  name: string;
  order?: number | undefined;
}

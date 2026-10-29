import type {
  EntityDto,
  ExtensibleEntityDto,
  ExtensibleObject,
  PagedAndSortedResultRequestDto,
} from '@lsw-abpvue/core';

export interface CreatePollDto extends ExtensibleObject {
  question: string;
  code: string;
  widget?: string | undefined;
  name?: string | undefined;
  allowMultipleVote?: boolean | undefined;
  showVoteCount?: boolean | undefined;
  showResultWithoutGivingVote?: boolean | undefined;
  showHoursLeft?: boolean | undefined;
  startDate?: string | undefined;
  endDate?: string | null | undefined;
  resultShowingEndDate?: string | null | undefined;
  pollOptions?: PollOptionDto[] | undefined;
}

export interface GetPollListInput extends PagedAndSortedResultRequestDto {
  filter?: string | undefined;
}

export interface GetResultDto extends EntityDto {
  question?: string | undefined;
  pollVoteCount: number;
  pollResultDetails?: PollResultDto[] | undefined;
}

export interface PollDto extends ExtensibleEntityDto<string> {
  question?: string | undefined;
  code?: string | undefined;
  widget?: string | undefined;
  name?: string | undefined;
  allowMultipleVote: boolean;
  voteCount: number;
  startDate: string;
  endDate?: string | null | undefined;
  creationTime: string;
}

export interface PollOptionDto extends EntityDto<string> {
  text?: string | undefined;
  order?: number | undefined;
  voteCount?: number | undefined;
}

export interface PollResultDto extends EntityDto {
  text?: string | undefined;
  voteCount: number;
}

export interface PollWidgetDto {
  name?: string | undefined;
}

export interface PollWithDetailsDto extends ExtensibleEntityDto<string> {
  question?: string | undefined;
  code?: string | undefined;
  widget?: string | undefined;
  name?: string | undefined;
  startDate: string;
  allowMultipleVote: boolean;
  voteCount: number;
  showVoteCount: boolean;
  showResultWithoutGivingVote: boolean;
  showHoursLeft: boolean;
  endDate?: string | null | undefined;
  resultShowingEndDate?: string | null | undefined;
  tenantId?: string | null | undefined;
  creationTime: string;
  pollOptions?: PollOptionDto[] | undefined;
}

export interface UpdatePollDto extends ExtensibleObject {
  question: string;
  code: string;
  widget?: string | undefined;
  name?: string | undefined;
  showVoteCount?: boolean | undefined;
  showResultWithoutGivingVote?: boolean | undefined;
  showHoursLeft?: boolean | undefined;
  startDate?: string | undefined;
  endDate?: string | null | undefined;
  resultShowingEndDate?: string | null | undefined;
  pollOptions?: PollOptionDto[] | undefined;
}

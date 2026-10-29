// What the backend already declares about its own values, as validators a form can
// spread into its controls. Two sources: the data annotations on a DTO property, and
// the attributes on an object extension property.
//
// The maps are sparse on purpose. A rule the backend enforces in code rather than in an
// attribute is not here, and a form still says whatever else it needs to say. A rule a
// DTO inherits stays in the map of the type that declares it, so a form that edits a
// derived DTO spreads the two together.

import { Validators } from '@lsw-abpvue/theme-shared';
import type { ValidatorMap } from '@lsw-abpvue/theme-shared';
import type {
  CreateFaqGroupDto,
  CreateFaqQuestionDto,
  CreateFaqSectionDto,
  UpdateFaqGroupDto,
  UpdateFaqQuestionDto,
  UpdateFaqSectionDto,
} from './models.js';

export const createFaqGroupDtoValidators = {
  name: [Validators.required(), Validators.maxLength(64)],
} satisfies ValidatorMap<CreateFaqGroupDto>;

export const createFaqQuestionDtoValidators = {
  sectionId: [Validators.required()],
  title: [Validators.required(), Validators.maxLength(256)],
  text: [Validators.required(), Validators.maxLength(16384)],
} satisfies ValidatorMap<CreateFaqQuestionDto>;

export const createFaqSectionDtoValidators = {
  groupId: [Validators.required()],
  name: [Validators.required(), Validators.maxLength(256)],
} satisfies ValidatorMap<CreateFaqSectionDto>;

export const updateFaqGroupDtoValidators = {
  name: [Validators.required(), Validators.maxLength(64)],
} satisfies ValidatorMap<UpdateFaqGroupDto>;

export const updateFaqQuestionDtoValidators = {
  title: [Validators.required(), Validators.maxLength(256)],
  text: [Validators.required(), Validators.maxLength(16384)],
} satisfies ValidatorMap<UpdateFaqQuestionDto>;

export const updateFaqSectionDtoValidators = {
  groupId: [Validators.required()],
  name: [Validators.required(), Validators.maxLength(256)],
} satisfies ValidatorMap<UpdateFaqSectionDto>;

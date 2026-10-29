export interface NewsletterPreferenceDetailsDto {
  preference?: string | undefined;
  displayPreference?: string | undefined;
  definition?: string | undefined;
  isSelectedByEmailAddress: boolean;
}

export interface PreferenceDetailsDto {
  preference?: string | undefined;
  isEnabled?: boolean | undefined;
}

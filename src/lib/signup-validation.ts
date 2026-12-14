export type SignupValues = {
  firstName: string;
  lastName: string;
  email: string;
  company: string;
  consent: boolean;
};

export type SignupField = "firstName" | "lastName" | "email" | "company" | "consent";

export type SignupErrors = Partial<Record<SignupField, string>>;

/** Same shape the subscribe route accepts. */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateSignup(
  values: SignupValues,
  options: { companyRequired: boolean; lastNameRequired?: boolean }
): SignupErrors {
  const errors: SignupErrors = {};
  const lastNameRequired = options.lastNameRequired !== false;
  if (!values.firstName.trim()) errors.firstName = "Ange ditt förnamn.";
  if (lastNameRequired && !values.lastName.trim()) {
    errors.lastName = "Ange ditt efternamn.";
  }

  const email = values.email.trim();
  if (!email) errors.email = "Ange din e-postadress.";
  else if (!EMAIL_PATTERN.test(email)) errors.email = "Ange en giltig e-postadress.";

  if (options.companyRequired && !values.company.trim()) {
    errors.company = "Ange företagsnamn.";
  }

  if (!values.consent) errors.consent = "Kryssa i rutan för att godkänna.";
  return errors;
}

export function hasSignupErrors(errors: SignupErrors): boolean {
  return Object.keys(errors).length > 0;
}

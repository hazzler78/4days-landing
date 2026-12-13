import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { hasSignupErrors, validateSignup } from "../src/lib/signup-validation";

const filled = {
  firstName: "Mikael",
  lastName: "Söderberg",
  email: "mikael@fourdays.ai",
  company: "fourdays.ai",
  consent: true,
};

describe("signup validation", () => {
  it("accepts a complete webbinar signup without a company", () => {
    const errors = validateSignup(
      { ...filled, company: "  " },
      { companyRequired: false }
    );
    assert.equal(hasSignupErrors(errors), false);
  });

  it("accepts nyhetsbrev with email, first name and consent only", () => {
    const errors = validateSignup(
      { ...filled, lastName: "", company: "" },
      { companyRequired: false, lastNameRequired: false }
    );
    assert.equal(hasSignupErrors(errors), false);
  });

  it("still requires a company on other forms", () => {
    const errors = validateSignup(
      { ...filled, company: "" },
      { companyRequired: true }
    );
    assert.equal(errors.company, "Ange företagsnamn.");
  });

  it("rejects a malformed email in Swedish", () => {
    const errors = validateSignup(
      { ...filled, email: "inte-en-adress" },
      { companyRequired: false }
    );
    assert.equal(errors.email, "Ange en giltig e-postadress.");
    assert.equal(hasSignupErrors(errors), true);
  });

  it("asks for the missing name and consent", () => {
    const errors = validateSignup(
      { ...filled, firstName: "", lastName: " ", email: "", consent: false },
      { companyRequired: false }
    );
    assert.equal(errors.firstName, "Ange ditt förnamn.");
    assert.equal(errors.lastName, "Ange ditt efternamn.");
    assert.equal(errors.email, "Ange din e-postadress.");
    assert.equal(errors.consent, "Kryssa i rutan för att godkänna.");
  });
});

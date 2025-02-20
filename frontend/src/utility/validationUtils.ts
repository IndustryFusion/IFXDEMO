//this utility file is for validating the form fields in the auth related pages
//email


export const validateEmail = (email: string,t: (key: string)=>string): string => {
  const emailPattern = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/;
  return emailPattern.test(email) ? '' : t('validation.email_invalid')
};
//company Registration number alphanumeric with space but no special chars.
export const validateRegistrationNum = (number: string,t: (key: string) => string): string => {
  const companyRegPattern = /^[a-zA-Z0-9\s]+$/;
  return companyRegPattern.test(number) ? '' : t('validation.registration_invalid')
};
//password validation min 8 chars including a special character and an integer
export const validatePassword = (password: string,t: (key: string) => string): string => {
const passwordPattern = /^(?=.*[!@#$%^&*(),.?":{}|<>;])(?=.*\d)[A-Za-z\d\s!@#$%^&*(),.?":{}|<>;]{8,}$/;
  return passwordPattern.test(password) ? '' : t('validation.password_invalid' )
}
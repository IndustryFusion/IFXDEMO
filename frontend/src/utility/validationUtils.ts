//this utility file is for validating the form fields in the auth related pages
//email
export const validateEmail = (email: string): string => {
    const emailPattern = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/;
    return emailPattern.test(email) ? '' : 'Please enter a valid email address.';
  };
//company Registration number alphanumeric with space but no special chars.
export const validateRegistrationNum = (number: string): string => {
    const companyRegPattern = /^[a-zA-Z0-9\s]+$/;
    return companyRegPattern.test(number) ? '' : 'Company registration can have spaces but can not have symbols';
  };
//password validation min 8 chars including a special character and an integer
export const validatePassword = (password: string): string => {
  const passwordPattern = /^(?=.*[!@#$%^&*(),.?":{}|<>;])(?=.*\d)[A-Za-z\d\s!@#$%^&*(),.?":{}|<>;]{8,}$/;
    return passwordPattern.test(password) ? '' : 'Passwords must be minimum 8 characters long including a number and a special character.'
}
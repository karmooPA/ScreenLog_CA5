const { isValidEmail, validateRegistration } = require('../../src/main/resources/static/js/validation.js');

const valid = { displayName: 'Alex', email: 'alex@example.com', password: 'password123' };
const nameError = 'Please enter your name.';
const emailError = 'Please enter a valid email address.';
const passwordError = 'Password must contain at least 8 characters.';

describe('registration validation', () => {
    test.each(['alex@example.com', ' alex@example.com ', 'a+b@example.org'])('accepts valid email %s', email => {
        expect(isValidEmail(email)).toBe(true);
    });

    test.each(['', ' ', 'alex', 'a@b', 'a b@example.com', null, undefined, 42])('rejects invalid email %p', email => {
        expect(isValidEmail(email)).toBe(false);
    });

    test('accepts complete valid registration', () => {
        expect(validateRegistration(valid)).toEqual({ isValid: true, errors: [] });
    });

    test('accepts minimum 8-character password and trimmed inputs', () => {
        expect(validateRegistration({
            displayName: ' Alex ',
            email: ' alex@example.com ',
            password: '12345678'
        })).toEqual({ isValid: true, errors: [] });
    });

    test.each([
        ['displayName', '', nameError],
        ['displayName', '   ', nameError],
        ['email', 'invalid', emailError],
        ['email', '', emailError],
        ['password', '1234567', passwordError],
        ['password', '', passwordError]
    ])('rejects invalid %s (%p)', (field, value, error) => {
        expect(validateRegistration({ ...valid, [field]: value })).toEqual({ isValid: false, errors: [error] });
    });

    test.each([{}, null, undefined, ''])('handles empty input %p', input => {
        expect(validateRegistration(input)).toEqual({
            isValid: false,
            errors: [nameError, emailError, passwordError]
        });
    });

    test('handles incomplete objects', () => {
        expect(validateRegistration({ email: valid.email })).toEqual({
            isValid: false,
            errors: [nameError, passwordError]
        });
        expect(validateRegistration({ displayName: valid.displayName })).toEqual({
            isValid: false,
            errors: [emailError, passwordError]
        });
    });
});

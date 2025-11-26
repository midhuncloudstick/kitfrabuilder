// src/utils/validation.ts

export function PhonenumberVal(value: string): [boolean, string?] {
    const phonregex = /^[0-9]+$/;
    if (!value || value === 'undefined' || value === 'false') {
        return [false, 'Phone number can’t be empty'];
    } else if (value.length !== 10) {
        return [false, 'Enter a valid 10-digit number'];
    } else if (!phonregex.test(value)) {
        return [false, 'Enter a valid phone number'];
    } else {
        return [true];
    }
}

export function validateEmail(value: string): [boolean, string?] {
    const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

    if (!value || value === 'undefined' || value === 'false') {
        return [false, 'Email can’t be empty'];
    } else if (!emailPattern.test(value)) {
        return [false, 'Enter a valid email'];
    } else {
        return [true,''];
    }
}

export function Namevalidation(key: string, value: string): [boolean, string?] {
    const nameval = /^[a-zA-Z]+$/;
    if (!value || value === 'undefined' || value === 'false') {
        return [false, `${key} can’t be empty`];
    } else if (value.length < 2) {
        return [false, `${key} needs to be more than 2 characters`];
    } else if (value.length > 10) {
        return [false, `${key} can’t exceed 10 characters`];
    } else if (!nameval.test(value)) {
        return [false, `${key} must only contain characters`];
    } else {
        return [true];
    }
}

export function passwordval(key: string, value: string): [boolean, string?] {
    if (!value || value === 'undefined' || value === 'false') {
        return [false, `${key} can’t be empty`];
    } else if (value.length < 8) {
        return [false, `Minimum length of ${key} is 8`];
    } else {
        return [true];
    }
}

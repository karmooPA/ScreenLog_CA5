import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import LoginForm from '../../js/react/LoginForm';

describe('LoginForm component', () => {
    test('renders email input, password input, and Log in button', () => {
        render(<LoginForm onSubmit={jest.fn()} />);

        expect(screen.getByLabelText('Email')).toBeInTheDocument();
        expect(screen.getByLabelText('Email')).toHaveValue('');
        expect(screen.getByLabelText('Password')).toBeInTheDocument();
        expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'password');
        expect(screen.getByRole('button', { name: 'Log in' })).toBeVisible();
    });

    test('submits entered credentials with trimmed email', async () => {
        const user = userEvent.setup();
        const onSubmit = jest.fn();
        render(<LoginForm onSubmit={onSubmit} />);

        const email = screen.getByLabelText('Email');
        const password = screen.getByLabelText('Password');
        await user.type(email, ' alex@example.com ');
        await user.type(password, 'password123');

        expect(onSubmit).not.toHaveBeenCalled();

        await user.click(screen.getByRole('button', { name: 'Log in' }));

        expect(onSubmit).toHaveBeenCalledTimes(1);
        expect(onSubmit).toHaveBeenCalledWith({ email: 'alex@example.com', password: 'password123' });
    });

    test.each([
        ['', ''],
        ['alex@example.com', ''],
        ['', 'password123'],
        ['   ', 'password123']
    ])('does not call onSubmit when required inputs are empty (%p, %p)', async (email, password) => {
        const user = userEvent.setup();
        const onSubmit = jest.fn();
        render(<LoginForm onSubmit={onSubmit} />);

        if (email) await user.type(screen.getByLabelText('Email'), email);
        if (password) await user.type(screen.getByLabelText('Password'), password);
        await user.click(screen.getByRole('button', { name: 'Log in' }));

        expect(onSubmit).not.toHaveBeenCalled();
    });
});

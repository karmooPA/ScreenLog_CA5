import React from 'react';
import renderer from 'react-test-renderer';
import LoginForm from '../../js/react/LoginForm';

test('matches the approved LoginForm snapshot', () => {
    const component = renderer.create(<LoginForm onSubmit={jest.fn()} />);
    expect(component.toJSON()).toMatchSnapshot();
    component.unmount();
});

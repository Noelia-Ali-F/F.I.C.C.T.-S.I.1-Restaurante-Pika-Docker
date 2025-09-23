import React from 'react';
import { RegisterForm } from '../../../components/Client';
import './Register.scss';

export function Register() {
  return (
    <div className='register-page'>
      <div className='register-page__content'>
        <h1>Únete a PIKA</h1>
        <RegisterForm />
      </div>
    </div>
  );
}
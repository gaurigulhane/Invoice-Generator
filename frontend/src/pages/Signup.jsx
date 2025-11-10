import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useAuth } from '../context/AuthContext.jsx';

const schema = yup.object({
  name: yup.string().required('Name is required'),
  email: yup.string().email('Enter a valid email').required('Email is required'),
  password: yup.string().min(6, 'Password must be at least 6 characters').required('Password is required'),
  companyName: yup.string().optional(),
});

const Signup = () => {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [formError, setFormError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(schema),
  });

  const onSubmit = async (values) => {
    try {
      setFormError('');
      await registerUser(values);
      navigate('/', { replace: true });
    } catch (error) {
      setFormError(error.response?.data?.message || 'Failed to create account. Please try again.');
    }
  };

  return (
    <div className="auth-screen">
      <form className="auth-card" onSubmit={handleSubmit(onSubmit)}>
        <h1>Create your account</h1>
        <p className="auth-card__subtitle">Start generating invoices in minutes</p>

        <label className="form-field">
          <span>Name</span>
          <input type="text" placeholder="Your full name" {...register('name')} />
          {errors.name && <span className="form-error">{errors.name.message}</span>}
        </label>

        <label className="form-field">
          <span>Email</span>
          <input type="email" placeholder="you@example.com" {...register('email')} />
          {errors.email && <span className="form-error">{errors.email.message}</span>}
        </label>

        <label className="form-field">
          <span>Password</span>
          <input type="password" placeholder="Create a password" {...register('password')} />
          {errors.password && <span className="form-error">{errors.password.message}</span>}
        </label>

        <label className="form-field">
          <span>Company Name</span>
          <input type="text" placeholder="Your company (optional)" {...register('companyName')} />
        </label>

        {formError && <div className="form-alert form-alert--error">{formError}</div>}

        <button type="submit" className="button button--full" disabled={isSubmitting}>
          {isSubmitting ? 'Signing up...' : 'Create Account'}
        </button>

        <p className="auth-card__footer">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </form>
    </div>
  );
};

export default Signup;


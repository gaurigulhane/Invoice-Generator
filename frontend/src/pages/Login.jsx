import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useAuth } from '../context/AuthContext.jsx';

const schema = yup.object({
  email: yup.string().email('Please enter a valid email').required('Email is required'),
  password: yup.string().min(6, 'Password must be at least 6 characters').required('Password is required'),
});

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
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
      await login(values);
      const redirectTo = location.state?.from?.pathname || '/';
      navigate(redirectTo, { replace: true });
    } catch (error) {
      setFormError(error.response?.data?.message || 'Failed to log in. Please try again.');
    }
  };

  return (
    <div className="auth-screen">
      <form className="auth-card" onSubmit={handleSubmit(onSubmit)}>
        <h1>Welcome back</h1>
        <p className="auth-card__subtitle">Log in to manage your invoices</p>

        <label className="form-field">
          <span>Email</span>
          <input type="email" placeholder="you@example.com" {...register('email')} />
          {errors.email && <span className="form-error">{errors.email.message}</span>}
        </label>

        <label className="form-field">
          <span>Password</span>
          <input type="password" placeholder="********" {...register('password')} />
          {errors.password && <span className="form-error">{errors.password.message}</span>}
        </label>

        {formError && <div className="form-alert form-alert--error">{formError}</div>}

        <button type="submit" className="button button--full" disabled={isSubmitting}>
          {isSubmitting ? 'Signing in...' : 'Log In'}
        </button>

        <p className="auth-card__footer">
          Need an account? <Link to="/signup">Sign up</Link>
        </p>
      </form>
    </div>
  );
};

export default Login;


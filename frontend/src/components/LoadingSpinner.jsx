const LoadingSpinner = ({ message = 'Loading...' }) => (
  <div className="loading-spinner">
    <div className="loading-spinner__circle" />
    <span>{message}</span>
  </div>
);

export default LoadingSpinner;


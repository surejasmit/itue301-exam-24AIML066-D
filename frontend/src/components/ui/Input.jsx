function Input({
  label,
  id,
  name,
  type = 'text',
  as = 'input',
  options = [],
  error = '',
  helperText = '',
  required = false,
  className = '',
  ...props
}) {
  const inputId = id || name;
  const controlClasses = [
    'form-control',
    as === 'textarea' ? 'form-textarea' : '',
    error ? 'has-error' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="form-field">
      {label && (
        <label htmlFor={inputId} className="form-label">
          {label}
          {required && <span className="form-required">*</span>}
        </label>
      )}

      {as === 'textarea' ? (
        <textarea id={inputId} name={name} className={controlClasses} {...props} />
      ) : as === 'select' ? (
        <select id={inputId} name={name} className={controlClasses} {...props}>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ) : (
        <input id={inputId} name={name} type={type} className={controlClasses} {...props} />
      )}

      {error ? (
        <span className="form-error">{error}</span>
      ) : helperText ? (
        <span className="form-helper">{helperText}</span>
      ) : null}
    </div>
  );
}

export default Input;

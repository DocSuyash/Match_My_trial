'use client';

export default function SearchForm({
  condition,
  gender,
  ageGroup,
  onFieldChange,
  onSubmit,
  disabled,
  errorMessage,
}) {
  return (
    <form className="search-form" onSubmit={onSubmit}>
      <label className="field">
        <span>Disease / Condition</span>
        <input
          type="text"
          name="condition"
          placeholder="Enter condition"
          value={condition}
          onChange={onFieldChange}
          disabled={disabled}
          required
        />
      </label>

      <fieldset className="field">
        <legend>Gender</legend>
        <div className="radio-row">
          <label>
            <input
              type="radio"
              name="gender"
              value="male"
              checked={gender === 'male'}
              onChange={onFieldChange}
              disabled={disabled}
            />
            male
          </label>
          <label>
            <input
              type="radio"
              name="gender"
              value="female"
              checked={gender === 'female'}
              onChange={onFieldChange}
              disabled={disabled}
            />
            female
          </label>
        </div>
      </fieldset>

      <fieldset className="field">
        <legend>Age</legend>
        <div className="radio-row">
          <label>
            <input
              type="radio"
              name="ageGroup"
              value="0-17"
              checked={ageGroup === '0-17'}
              onChange={onFieldChange}
              disabled={disabled}
            />
            0 - 17
          </label>
          <label>
            <input
              type="radio"
              name="ageGroup"
              value="18+"
              checked={ageGroup === '18+'}
              onChange={onFieldChange}
              disabled={disabled}
            />
            18 +
          </label>
        </div>
      </fieldset>

      {errorMessage ? <p className="form-error">{errorMessage}</p> : null}

      <button type="submit" className="search-button" disabled={disabled}>
        Search
      </button>
    </form>
  );
}

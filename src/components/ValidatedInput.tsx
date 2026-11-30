import React from "react";
import { Controller } from "react-hook-form";
import TextField from "@mui/material/TextField";

type FormProps = {
  label: string;
  id: string;
  error: boolean;
  errorText: string;
  rules: Rules;
  control: any;
  autoFocus?: boolean;
  margin?: "normal";
  type?: string;
  startAdornment?: React.ReactNode;
  variant?: "outlined" | "standard";
};

type Rules = {
  required: boolean;
  pattern?: any;
  minLength?: number;
  maxLength?: number;
};

const ValidatedInput: React.FC<FormProps> = ({
  label,
  id,
  error,
  control,
  autoFocus = false,
  errorText,
  rules,
  margin,
  type,
  startAdornment,
  variant,
}) => {
  return (
    <>
      <Controller
        render={({ field: { name, value, onChange } }) => (
          <TextField
            autoComplete={id}
            fullWidth
            id={id}
            label={label}
            autoFocus={autoFocus}
            name={name}
            value={value}
            onChange={(event) => {
              if (
                rules.maxLength === undefined ||
                event.target.value.length <= rules.maxLength
              ) {
                onChange(event);
              }
            }}
            inputProps={{ maxLength: rules.maxLength }}
            error={error}
            helperText={error && errorText}
            margin={margin}
            type={type}
            InputProps={{ startAdornment: startAdornment }}
            variant={variant}
          />
        )}
        control={control}
        name={id}
        defaultValue=""
        rules={rules}
      />
    </>
  );
};

export default ValidatedInput;

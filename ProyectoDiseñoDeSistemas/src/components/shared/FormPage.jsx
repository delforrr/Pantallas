import { Children, cloneElement, Fragment, isValidElement, useId } from 'react';
import { Box, Button, Chip, IconButton, Paper, Tooltip, Typography } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import SaveIcon from '@mui/icons-material/Save';

export function FormBlock({ children, columns }) {
  return <Paper variant="outlined" sx={{ p: 1.5, borderRadius: '14px', minWidth: 0, backgroundImage: 'none' }}>
    <Box sx={{ display: 'grid', gap: 1.5, minWidth: 0, ...(columns && {
      gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: `repeat(${Math.min(columns, 2)}, minmax(0, 1fr))`, lg: `repeat(${columns}, minmax(0, 1fr))` },
      '& > *': { minWidth: 0 },
      '@media (max-width: 599px)': { '& > *': { gridColumn: 'auto' } },
    }) }}>{children}</Box>
  </Paper>;
}

// The same page shell for document forms and administrative create/edit forms.
export default function FormPage({ open = true, title, onClose, onSubmit, children, action = 'Guardar cambios', submitDisabled = false, showSubmit = true, status, actions, footerActions, maxWidth = 1000 }) {
  const headingId = useId();
  if (!open) return null;
  const submit = event => {
    event.preventDefault();
    const form = event.currentTarget;
    if (onSubmit && !submitDisabled) onSubmit(event);
    else if (actions) {
      // Keep the existing click handlers and validation of legacy forms.
      const buttons = form.querySelectorAll('[data-form-actions] button');
      const save = buttons[buttons.length - 1];
      if (save && !save.disabled) save.click();
    }
    requestAnimationFrame(() => {
      if (!form.isConnected) return;
      const invalid = form.querySelector('[aria-invalid="true"]') || [...form.querySelectorAll('[role="alert"]')].at(-1);
      if (invalid) { invalid.setAttribute('tabindex', '-1'); invalid.focus(); }
    });
  };
  const flatten = nodes => Children.toArray(nodes).flatMap(child => isValidElement(child) && child.type === Fragment ? flatten(child.props.children) : [child]);
  const headerActions = actions && flatten(actions).map(child => isValidElement(child) && child.type === Button
    ? cloneElement(child, { startIcon: child.props.variant === 'contained' ? child.props.startIcon || <SaveIcon /> : child.props.startIcon })
    : child);
  return <Box component="form" aria-labelledby={headingId} onSubmit={submit} noValidate={Boolean(actions) && !onSubmit} sx={{
    display: 'grid', gap: 1.5, minWidth: 0, width: '100%', maxWidth: typeof maxWidth === 'number' ? maxWidth : 1000, mx: 'auto',
    '& section.MuiPaper-root': { p: 1.5, borderRadius: '14px' },
    '& section.MuiPaper-root > .MuiStack-root': { gap: 1.5 },
  }}>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', minWidth: 0 }}>
      <Tooltip title="Volver al listado"><IconButton aria-label="Volver al listado" onClick={onClose}><ArrowBackIcon /></IconButton></Tooltip>
      {typeof title === 'string' ? <Typography id={headingId} component="h1" variant="h5" sx={{ fontWeight: 700, flex: 1 }}>{title}</Typography>
        : <Box id={headingId} role="heading" aria-level={1} sx={{ flex: 1, minWidth: 0, typography: 'h5', fontWeight: 700, '& .MuiSvgIcon-root': { verticalAlign: 'middle' }, '& .MuiTypography-h6': { typography: 'h5', fontWeight: 700 } }}>{title}</Box>}
      {status && (typeof status === 'string' ? <Chip size="small" label={status} /> : status)}
      <Box data-form-actions sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', '& .MuiButton-root': { minHeight: 44 } }}>
        {headerActions || <><Button color="inherit" onClick={onClose}>Cancelar</Button>
          {showSubmit && <Button type="submit" variant="contained" startIcon={<SaveIcon />} disabled={submitDisabled}>{action}</Button>}</>}
      </Box>
    </Box>
    {children}
    {footerActions}
  </Box>;
}

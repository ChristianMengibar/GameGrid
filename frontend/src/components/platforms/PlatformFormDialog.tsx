import { useEffect, useState } from 'react';
import type { ChangeEvent } from 'react';

import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
  Typography,
} from '@mui/material';

import AddIcon from '@mui/icons-material/Add';

import type {
  Platform,
  PlatformRequest,
} from '../../types/platform';

interface PlatformFormDialogProps {
  open: boolean;
  platform?: Platform | null;
  nextDisplayOrder: number;
  onClose: () => void;
  onSave: (request: PlatformRequest) => Promise<unknown>;
  onUploadImage: (file: File) => Promise<string>;
}

export default function PlatformFormDialog(
  props: PlatformFormDialogProps
) {
  if (!props.open) return null;

  return (
    <PlatformFormContent
      key={props.platform?.id ?? 'new'}
      {...props}
    />
  );
}

function PlatformFormContent({
  open,
  platform,
  nextDisplayOrder,
  onClose,
  onSave,
  onUploadImage,
}: PlatformFormDialogProps) {
  const isEditing = Boolean(platform);

  const [name, setName] = useState(platform?.name ?? '');
  const [color, setColor] = useState(
    platform?.color ?? '#6750A4'
  );

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(
    platform?.imageUrl ?? null
  );

  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const currentImage = previewUrl || uploadedUrl;

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  function handleImageChange(
    event: ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    event.target.value = '';

    if (!file) return;

    if (
      !['image/png', 'image/jpeg', 'image/webp'].includes(
        file.type
      )
    ) {
      setFormError('Selecciona una imagen PNG, JPG o WEBP.');
      return;
    }

    if (file.size === 0 || file.size > 5 * 1024 * 1024) {
      setFormError(
        'La imagen debe tener un tamaño entre 1 byte y 5 MB.'
      );
      return;
    }

    setImageFile(file);
    setUploadedUrl(null);
    setPreviewUrl(URL.createObjectURL(file));
    setFormError(null);
  }

  function handleRemoveImage() {
    setImageFile(null);
    setPreviewUrl('');
    setUploadedUrl(null);
    setFormError(null);
  }

  async function handleSave() {
    const trimmedName = name.trim();

    if (!trimmedName) {
      setFormError('Introduce el nombre de la plataforma.');
      return;
    }

    if (trimmedName.length > 100) {
      setFormError(
        'El nombre no puede superar los 100 caracteres.'
      );
      return;
    }

    const slug = platform?.slug ?? trimmedName
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');

    if (!slug) {
      setFormError('Introduce un nombre válido.');
      return;
    }

    if (!/^#[0-9A-Fa-f]{6}$/.test(color)) {
      setFormError('Selecciona un color válido.');
      return;
    }

    setSaving(true);
    setFormError(null);

    try {
      let imageUrl = uploadedUrl;

      if (imageFile && !imageUrl) {
        imageUrl = await onUploadImage(imageFile);
        setUploadedUrl(imageUrl);
      }

      await onSave({
        name: trimmedName,
        slug,
        imageUrl,
        color,
        displayOrder:
          platform?.displayOrder ?? nextDisplayOrder,
      });

      onClose();
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : isEditing
            ? 'No se ha podido actualizar la plataforma.'
            : 'No se ha podido crear la plataforma.'
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog
      open={open}
      onClose={() => {
        if (!saving) onClose();
      }}
      fullWidth
      maxWidth="sm"
    >
      <DialogTitle>
        {isEditing ? 'Editar plataforma' : 'Añadir plataforma'}
      </DialogTitle>

      <DialogContent>
        <Stack spacing={3} sx={{ mt: 1 }}>
          {formError && (
            <Alert severity="error">
              {formError}
            </Alert>
          )}

          <TextField
            label="Nombre de la plataforma"
            placeholder="Ej. PlayStation 4"
            value={name}
            onChange={(event) => setName(event.target.value)}
            fullWidth
            required
            disabled={saving}
          />

          <Box>
            <Typography sx={{ mb: 1, fontWeight: 600 }}>
              Imagen de la plataforma (opcional)
            </Typography>

            <Button
              component="label"
              variant="outlined"
              fullWidth
              disabled={saving}
              startIcon={<AddIcon />}
            >
              {currentImage
                ? 'Cambiar imagen'
                : 'Seleccionar imagen'}

              <input
                type="file"
                hidden
                accept="image/png,image/jpeg,image/webp"
                onChange={handleImageChange}
                disabled={saving}
              />
            </Button>

            <Typography
              variant="caption"
              color="text.secondary"
            >
              PNG, JPG o WEBP · Máximo 5 MB
            </Typography>

            {currentImage && (
              <Box sx={{ mt: 2 }}>
                <Box
                  sx={{
                    p: 2,
                    borderRadius: 3,
                    background: `radial-gradient(
                      ellipse at center,
                      ${color}40,
                      transparent 80%
                    )`,
                    border: '1px solid',
                    borderColor: 'divider',
                    borderBottom: `3px solid ${color}`,
                    textAlign: 'center',
                  }}
                >
                  <Box
                    component="img"
                    src={currentImage}
                    alt="Vista previa"
                    sx={{
                      width: '100%',
                      height: 160,
                      objectFit: 'contain',
                    }}
                  />

                  <Typography sx={{ fontWeight: 600 }}>
                    {name.trim() || 'Nueva plataforma'}
                  </Typography>
                </Box>

                <Typography
                  variant="caption"
                  sx={{ overflowWrap: 'anywhere' }}
                >
                  {imageFile?.name}
                </Typography>

                <Button
                  size="small"
                  color="error"
                  disabled={saving}
                  onClick={handleRemoveImage}
                >
                  Quitar imagen
                </Button>
              </Box>
            )}
          </Box>

          <TextField
            label="Color de la plataforma"
            type="color"
            value={color}
            onChange={(event) => setColor(event.target.value)}
            fullWidth
            disabled={saving}
          />
        </Stack>
      </DialogContent>

      <DialogActions sx={{ p: 3 }}>
        <Button
          onClick={onClose}
          disabled={saving}
        >
          Cancelar
        </Button>

        <Button
          variant="contained"
          onClick={handleSave}
          disabled={saving || !name.trim()}
        >
          {saving
            ? 'Guardando...'
            : isEditing
              ? 'Guardar cambios'
              : 'Añadir plataforma'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
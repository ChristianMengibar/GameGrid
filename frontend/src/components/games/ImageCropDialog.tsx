import { useEffect, useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import {
  Alert, Box, Button, CircularProgress, Dialog, DialogActions,
  DialogContent, DialogTitle, FormControlLabel, IconButton,
  Slider, Stack, Switch, Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import ZoomInIcon from '@mui/icons-material/ZoomIn';
import ZoomOutIcon from '@mui/icons-material/ZoomOut';
import RotateLeftIcon from '@mui/icons-material/RotateLeft';
import RotateRightIcon from '@mui/icons-material/RotateRight';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import CheckIcon from '@mui/icons-material/Check';

interface ImageCropDialogProps {
  open: boolean;
  image: string;
  onClose: () => void;
  onApply: (file: File) => void;
}

const OUTPUT_SIZE = 1024;
const MIN_ZOOM = 0.1;
const MAX_ZOOM = 1;
type Point = { x: number; y: number };
const CENTER: Point = { x: 0, y: 0 };

export default function ImageCropDialog({ open, image, onClose, onApply }: ImageCropDialogProps) {
  return (
    <Dialog open={open} maxWidth="sm" fullWidth slotProps={{ paper: { sx: { borderRadius: 3 } } }}>
      {open && <ImageCropContent key={image} image={image} onClose={onClose} onApply={onApply} />}
    </Dialog>
  );
}

function fitZoom(image: HTMLImageElement, rotation: number) {
  const swapped = rotation % 180 !== 0;
  const width = swapped ? image.naturalHeight : image.naturalWidth;
  const height = swapped ? image.naturalWidth : image.naturalHeight;
  return Math.min(width, height) / Math.max(width, height);
}

// Mantiene centrado el eje corto y limita el desplazamiento al sobrante.
function constrainPosition(image: HTMLImageElement, rotation: number, zoom: number, position: Point): Point {
  const swapped = rotation % 180 !== 0;
  const width = swapped ? image.naturalHeight : image.naturalWidth;
  const height = swapped ? image.naturalWidth : image.naturalHeight;
  const scale = OUTPUT_SIZE / Math.min(width, height) * zoom;
  const maxX = Math.max(0, (width * scale - OUTPUT_SIZE) / 2);
  const maxY = Math.max(0, (height * scale - OUTPUT_SIZE) / 2);
  return {
    x: Math.max(-maxX, Math.min(maxX, position.x)),
    y: Math.max(-maxY, Math.min(maxY, position.y)),
  };
}

function drawCover(canvas: HTMLCanvasElement, image: HTMLImageElement, zoom: number, rotation: number, position: Point) {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('No se ha podido procesar la imagen.');
  const size = OUTPUT_SIZE;
  const w = image.naturalWidth;
  const h = image.naturalHeight;
  const base = size / Math.min(w, h);
  const radians = rotation * Math.PI / 180;
  ctx.clearRect(0, 0, size, size);
  ctx.fillStyle = '#111111';
  ctx.fillRect(0, 0, size, size);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  // Fondo ampliado y difuminado, independiente del encuadre principal.
  ctx.save();
  ctx.translate(size / 2, size / 2);
  ctx.rotate(radians);
  ctx.filter = 'blur(35px) brightness(0.65)';
  const backgroundScale = base * 1.25;
  ctx.drawImage(image, -w * backgroundScale / 2, -h * backgroundScale / 2, w * backgroundScale, h * backgroundScale);
  ctx.restore();
  // La misma composición se usa para la vista previa y el JPG final.
  ctx.save();
  ctx.translate(size / 2 + position.x, size / 2 + position.y);
  ctx.rotate(radians);
  const scale = base * zoom;
  ctx.drawImage(image, -w * scale / 2, -h * scale / 2, w * scale, h * scale);
  ctx.restore();
}

function ImageCropContent({ image, onClose, onApply }: Omit<ImageCropDialogProps, 'open'>) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{ id: number; x: number; y: number; start: Point; scale: number } | null>(null);
  const [loaded, setLoaded] = useState<HTMLImageElement | null>(null);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [position, setPosition] = useState<Point>(CENTER);
  const [showGrid, setShowGrid] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const source = new Image();
    let active = true;
    source.onload = () => { if (active) setLoaded(source); };
    source.onerror = () => { if (active) setError('No se ha podido cargar la imagen.'); };
    source.src = image;
    return () => { active = false; };
  }, [image]);

  useEffect(() => {
    if (loaded && canvasRef.current) drawCover(canvasRef.current, loaded, zoom, rotation, position);
  }, [loaded, zoom, rotation, position]);

  function changeZoom(value: number) {
    const minimum = loaded ? Math.min(MIN_ZOOM, fitZoom(loaded, rotation)) : MIN_ZOOM;
    const next = Math.max(minimum, Math.min(MAX_ZOOM, value));
    setZoom(next);
    if (loaded) setPosition(previous => constrainPosition(loaded, rotation, next, previous));
  }
  function adjust() {
    if (!loaded) return;
    setZoom(fitZoom(loaded, rotation));
    setPosition(CENTER);
  }
  function fill() { setZoom(1); setPosition(CENTER); }
  function reset() { fill(); setRotation(0); setShowGrid(true); setError(null); }
  function rotate(amount: number) {
    setRotation(previous => (previous + amount + 360) % 360);
    setPosition(CENTER);
  }
  function startDrag(event: PointerEvent<HTMLCanvasElement>) {
    if (!loaded || processing || event.button !== 0) return;
    const rect = event.currentTarget.getBoundingClientRect();
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, start: position, scale: OUTPUT_SIZE / rect.width };
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function moveDrag(event: PointerEvent<HTMLCanvasElement>) {
    const current = drag.current;
    if (!loaded || processing || !current || current.id !== event.pointerId) return;
    setPosition(constrainPosition(loaded, rotation, zoom, { x: current.start.x + (event.clientX - current.x) * current.scale, y: current.start.y + (event.clientY - current.y) * current.scale }));
  }
  function stopDrag(event: PointerEvent<HTMLCanvasElement>) {
    if (drag.current?.id === event.pointerId) drag.current = null;
  }
  async function apply() {
    if (!loaded || processing) return;
    setProcessing(true);
    setError(null);
    try {
      const output = document.createElement('canvas');
      output.width = OUTPUT_SIZE;
      output.height = OUTPUT_SIZE;
      drawCover(output, loaded, zoom, rotation, position);
      const blob = await new Promise<Blob>((resolve, reject) => {
        output.toBlob(value => value ? resolve(value) : reject(new Error('No se ha podido guardar la portada.')), 'image/jpeg', 0.95);
      });
      onApply(new File([blob], `cover-${Date.now()}.jpg`, { type: 'image/jpeg' }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se ha podido guardar la portada.');
    } finally { setProcessing(false); }
  }

  return (
    <>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontWeight: 700 }}>
        Ajustar portada
        <IconButton aria-label="Cerrar editor" onClick={onClose} disabled={processing}><CloseIcon /></IconButton>
      </DialogTitle>
      <DialogContent dividers>
        <Stack spacing={2}>
          {error && <Alert severity="error">{error}</Alert>}
          <Typography variant="body2" color="text.secondary">Desplaza la portada por su eje largo sin perder la simetría. Usa Ajustar para verla completa o Rellenar para ocupar todo el cuadrado.</Typography>
          <Box sx={{ position: 'relative', width: '100%', maxWidth: 380, aspectRatio: '1 / 1', mx: 'auto', bgcolor: '#111111', overflow: 'hidden', border: '2px solid #fff', borderRadius: 1 }}>
            <Box component="canvas" ref={canvasRef} width={OUTPUT_SIZE} height={OUTPUT_SIZE}
              onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={stopDrag} onPointerCancel={stopDrag} onLostPointerCapture={stopDrag}
              sx={{ display: 'block', width: '100%', height: '100%', touchAction: 'none', cursor: processing ? 'wait' : 'grab', '&:active': { cursor: 'grabbing' } }} />
            {showGrid && [1, 2].map(n => <Box key={n} sx={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
              <Box sx={{ position: 'absolute', left: `${n * 100 / 3}%`, top: 0, bottom: 0, borderLeft: '1px solid rgba(255,255,255,0.8)' }} />
              <Box sx={{ position: 'absolute', top: `${n * 100 / 3}%`, left: 0, right: 0, borderTop: '1px solid rgba(255,255,255,0.8)' }} />
            </Box>)}
            {!loaded && !error && <CircularProgress sx={{ position: 'absolute', top: '45%', left: '45%' }} />}
          </Box>
          <Typography variant="caption" color="text.secondary" sx={{ textAlign: 'center' }}>Formato cuadrado · 1024 × 1024 píxeles</Typography>
          <Stack direction="row" spacing={1}>
            <Button fullWidth variant="outlined" onClick={adjust} disabled={!loaded || processing}>Ajustar</Button>
            <Button fullWidth variant="outlined" onClick={fill} disabled={!loaded || processing}>Rellenar</Button>
          </Stack>
          <Typography variant="subtitle2">Zoom</Typography>
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
            <IconButton aria-label="Reducir zoom" onClick={() => changeZoom(zoom - 0.05)} disabled={processing || !loaded || zoom <= Math.min(MIN_ZOOM, loaded ? fitZoom(loaded, rotation) : MIN_ZOOM)}><ZoomOutIcon /></IconButton>
            <Slider aria-label="Zoom de la portada" min={loaded ? Math.min(MIN_ZOOM, fitZoom(loaded, rotation)) : MIN_ZOOM} max={MAX_ZOOM} step={0.01} value={zoom} onChange={(_, value) => changeZoom(value as number)} disabled={processing || !loaded} />
            <IconButton aria-label="Aumentar zoom" onClick={() => changeZoom(zoom + 0.05)} disabled={processing || !loaded || zoom >= MAX_ZOOM}><ZoomInIcon /></IconButton>
            <Typography variant="body2" sx={{ minWidth: 48 }}>{zoom.toFixed(2)}x</Typography>
          </Stack>
          <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1 }}>
            <Button variant="outlined" size="small" startIcon={<RotateLeftIcon />} onClick={() => rotate(-90)} disabled={processing || !loaded}>Girar izquierda</Button>
            <Button variant="outlined" size="small" startIcon={<RotateRightIcon />} onClick={() => rotate(90)} disabled={processing || !loaded}>Girar derecha</Button>
          </Stack>
          <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}>
            <FormControlLabel control={<Switch checked={showGrid} onChange={event => setShowGrid(event.target.checked)} disabled={processing} />} label="Mostrar cuadrícula" />
            <Button color="inherit" startIcon={<RestartAltIcon />} onClick={reset} disabled={processing || !loaded}>Restablecer</Button>
          </Stack>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2, gap: 1 }}>
        <Button color="inherit" onClick={onClose} disabled={processing}>Cancelar</Button>
        <Button variant="contained" onClick={() => void apply()} disabled={processing || !loaded} startIcon={processing ? <CircularProgress size={18} color="inherit" /> : <CheckIcon />}>
          {processing ? 'Procesando...' : 'Aplicar recorte'}
        </Button>
      </DialogActions>
    </>
  );
}

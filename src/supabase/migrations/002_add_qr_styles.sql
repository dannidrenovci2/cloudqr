-- Add QR code styling columns
ALTER TABLE qr_codes 
ADD COLUMN qr_color TEXT DEFAULT '#2563eb',
ADD COLUMN qr_dot_style TEXT DEFAULT 'rounded',
ADD COLUMN qr_corner_style TEXT DEFAULT 'extra-rounded';

-- Add comment
COMMENT ON COLUMN qr_codes.qr_color IS 'Primary color for QR code dots (hex format)';
COMMENT ON COLUMN qr_codes.qr_dot_style IS 'Dot style: rounded, square, dots, classy, classy-rounded';
COMMENT ON COLUMN qr_codes.qr_corner_style IS 'Corner style: square, extra-rounded, dot';

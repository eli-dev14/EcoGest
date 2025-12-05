-- Create storage bucket for report photos
INSERT INTO storage.buckets (id, name, public)
VALUES ('reports', 'reports', true);

-- Allow authenticated users to upload their own reports photos
CREATE POLICY "Users can upload report photos"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'reports' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

-- Allow everyone to view report photos (since reports are public)
CREATE POLICY "Anyone can view report photos"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'reports');

-- Allow users to update their own photos
CREATE POLICY "Users can update their own report photos"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'reports' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

-- Allow users to delete their own photos
CREATE POLICY "Users can delete their own report photos"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'reports' AND
  auth.uid()::text = (storage.foldername(name))[1]
);
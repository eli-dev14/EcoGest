-- Add missing DELETE policy for reports
-- This allows users to delete their own reports and admins to delete any report

-- Users can delete own reports
CREATE POLICY "Users can delete own reports"
  ON public.reports FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Admins can delete any report
CREATE POLICY "Admins can delete any report"
  ON public.reports FOR DELETE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

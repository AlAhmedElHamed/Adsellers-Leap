-- Create a function to check budget alerts when spent amount changes
CREATE OR REPLACE FUNCTION check_budget_alerts_trigger()
RETURNS TRIGGER AS $$
BEGIN
  -- Only trigger if spent amount increased significantly (more than $10 change)
  IF NEW.spent > OLD.spent + 10 THEN
    -- This would ideally call the notification service, but for now we'll rely on periodic checks
    NULL;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to check budget alerts when spent amount is updated
CREATE TRIGGER campaign_spent_update_trigger
  AFTER UPDATE OF spent ON campaigns
  FOR EACH ROW
  EXECUTE FUNCTION check_budget_alerts_trigger();

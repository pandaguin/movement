CREATE TABLE `movement_records` (
  `user_id` text NOT NULL,
  `record_key` text NOT NULL,
  `stamp` text NOT NULL,
  `value_json` text NOT NULL,
  PRIMARY KEY (`user_id`, `record_key`)
);

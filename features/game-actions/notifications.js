// Kyle: implement the visual notification. API agreed for all feature owners.
export function notify(message, type = 'success') {
  // TODO: render safely in #notification-container; handle success/error/info.
  console.info(`[${type}] ${message}`);
}

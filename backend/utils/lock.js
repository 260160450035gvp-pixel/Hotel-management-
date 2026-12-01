// A tiny in-memory lock. It makes booking requests for the same room run one at a
// time, so two users cannot both pass the availability check at the same moment.
// (It works for a single server process, which is what this project uses.)
const queues = new Map();

async function withLock(key, task) {
  const previous = queues.get(key) || Promise.resolve();
  const current = previous.catch(() => {}).then(task);
  queues.set(key, current);
  try {
    return await current;
  } finally {
    if (queues.get(key) === current) queues.delete(key);
  }
}

module.exports = withLock;

export function flushSpawnQueue({ queue, path, enemies, elapsed, createEnemy }) {
  let spawned = 0
  let nextElapsed = elapsed

  while (queue.length > 0 && nextElapsed >= queue[0].interval) {
    nextElapsed -= queue[0].interval
    const entry = queue.shift()

    if (path?.length > 0) {
      enemies.push(createEnemy(path, entry.type))
      spawned++
    }
  }

  return { elapsed: nextElapsed, spawned }
}

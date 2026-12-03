import { getPayload } from 'payload'
import config, { usingPostgres } from './payload.config'
import { seed } from './seed'

const payload = await getPayload({ config })
const { totalDocs } = await payload.count({ collection: 'departments' })
if (totalDocs > 0) {
  payload.logger.info('seed: database already has content, skipping')
} else {
  // Starter logins only on a local SQLite database; on the live site, create the first admin at /admin.
  await seed(payload, { starterLogins: !usingPostgres })
}
process.exit(0)

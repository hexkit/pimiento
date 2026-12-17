import { extractLinkToken } from '../../mail/calculations/extractLinkToken.js';
import { type Mail } from '../../mail/models/Mail.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { accountMailSubjectByKind } from '../data/accountMailSubjectByKind.js';
import { type AccountMailKind } from '../models/AccountMailKind.js';

export async function receiveAccountMail(
  world: E2eWorld,
  name: string,
  kind: AccountMailKind,
): Promise<void> {
  const mail: Mail = await world.waitForMail({
    recipient: world.requireShopper(name).email,
    subject: accountMailSubjectByKind[kind],
  });

  world.resources.record(kind, name, {
    id: mail.id,
    token: extractLinkToken(mail),
  });
}

import { Icon } from './Icon';
import { Card } from './layout';

export function UdemyNotice() {
  return (
    <Card className="flex items-start gap-2.5 text-left">
      <Icon name="info" className="size-4.5 text-accent" />
      <p className="text-body-sm text-on-surface-variant">
        <strong className="text-on-surface">Udemy lectures use your Udemy login token.</strong> To
        list and extract captions, the extension reads your <code>access_token</code> cookie and
        sends it to your dubbing server with that request. It is not stored.
      </p>
    </Card>
  );
}

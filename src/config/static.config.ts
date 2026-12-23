import { NestExpressApplication } from '@nestjs/platform-express';
import * as path from 'path';

export default (app: NestExpressApplication) => {
  // Configurar assets estáticos y motor de vistas
  app.useStaticAssets(path.join(__dirname, '..', '..', 'public'), {
    index: 'index.html',
    prefix: '/public',
  });
};

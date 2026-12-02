# @novice1/validator-joi

[joi](https://www.npmjs.com/package/joi) validator to use with [@novice1/routing](https://www.npmjs.com/package/@novice1/routing).

It provides a middleware that can validate `req.params`, `req.body`, `req.query`, `req.headers`, `req.cookies` and `req.files` against a schema using [joi](https://www.npmjs.com/package/joi) validation.

## Installation

```bash
npm install @novice1/validator-joi
```

Peer dependencies: `joi` (^18.3.2), `@novice1/controller`, `@standard-schema/spec` and `@novice1/routing` (^2.2.2, optional).

## Usage

### Set validator

```ts
// router.ts

import routing from '@novice1/routing';
import { validatorJoi } from '@novice1/validator-joi';

const router = routing();
export default router;

router.setValidators(
  validatorJoi({
    // Joi.AsyncValidationOptions (default: { stripUnknown: true })
    options: { stripUnknown: true },
    // middleware in case validation fails
    onerror: function (err, req, res, next) {
      res.status(400).json(err);
    },
    // name of the route parameter containing the schema
    schemaKey: 'schema',
    // name of the route parameter containing the options (default: 'validatorOptions')
    optionsKey: 'validatorOptions',
  })
);
```

All properties are optional. If `schemaKey` is omitted, the whole route `parameters` object is used as the schema.

`routeValidatorJoi(options?, onerror?)` is a shortcut for `validatorJoi({ options, onerror, schemaKey: 'schema' })`.

### Create schema

```ts
// schema.ts
import router from './router';
import { ValidatorJoiSchema } from '@novice1/validator-joi';
import Joi from 'joi';

// schema for "req.body"
const bodySchema = Joi.object({
  name: Joi.string().required(),
}).required();

export const routeSchema: ValidatorJoiSchema = Joi.object().keys({
  body: bodySchema,
});

// or
/*
export const routeSchema: ValidatorJoiSchema = {
    body: bodySchema
}
*/

// or
/*
export const routeSchema: ValidatorJoiSchema = {
    body: {                
       name: Joi.string().required()
    }
}
*/
```

### Create route

```ts
import router from './router';
import { routeSchema } from './schema';
import routing from '@novice1/routing';
import express from 'express';

router.post(
  {
    name: 'Post item',
    path: '/items',

    parameters: {
      // the schema to validate
      schema: routeSchema,
    },

    // body parser
    preValidators: express.json(),
  },
  function (req: routing.Request<unknown, { name: string }, { name: string }>, res) {
    res.json({ name: req.body.name });
  }
);
```

### Transformations

Data can be transformed with methods like `Joi.string().trim()` and more.

`req.query` being readonly, its tranformed values can be
retrieved from `req.validated().query`.

For `req.params`, `req.body`, `req.headers`, `req.cookies` and `req.files`, the tranformation is applied on them and `req.validated()` can still be used if you prefer.

|             | raw data    | transformed                                |
| ----------- | ----------- | ------------------------------------------ |
| **params**  |             | `req.params` or `req.validated().params`   |
| **query**   | `req.query` | `req.validated().query`                    |
| **body**    |             | `req.body` or `req.validated().body`       |
| **headers** |             | `req.headers` or `req.validated().headers` |
| **cookies** |             | `req.cookies` or `req.validated().cookies` |
| **files**   |             | `req.files` or `req.validated().files`     |

```ts
/**
 * Since express@5 and @novice1/routing@2, req.query is readonly.
 * The parsed and validated result can be found by calling the function 'req.validated()'.
 */
router.get(
  {
    name: 'Main app',
    path: '/app',
    parameters: {
      schema: {
        query: {
          version: Joi.number(),
        },
      },
    },
  },
  function (req, res) {
    res.json(req.validated?.<{ version?: number }>().query?.version);
  }
);
```

### Typed route helpers

`route` and `withSettings` build a route whose handler is typed from its schema: `params` and `body` are inferred and `req.validated()` returns the validated parts. They store `schema`, `options` and `onerror` in the route `parameters` under the keys `schema`, `validatorOptions` and `onerror`, so register the validator with `routeValidatorJoi()` (or `schemaKey: 'schema'`).

```ts
import routing from '@novice1/routing';
import { route, routeValidatorJoi, withSettings } from '@novice1/validator-joi';
import Joi from 'joi';

const router = routing().setValidators(routeValidatorJoi());

const body = Joi.object({ name: Joi.string().required() }).required();

// route(settings, ...handlers)
router.post(
  ...route({ path: '/items', schema: { body } }, (req, res) => {
    res.json({ name: req.validated?.().body?.name });
  })
);

// withSettings(settings).route<ResBody, Locals>(...handlers)
router.put(
  ...withSettings({ path: '/items/:id', schema: { body } }).route<{ ok: boolean }>((req) => {
    const { body } = req.validated!();
    return { ok: !!body.name };
  })
);
```

Handlers are wrapped with [`@novice1/controller`](https://www.npmjs.com/package/@novice1/controller), so they may also **return** the response body.

### Overrides

Override the validator options and the error handler for a route. Route-level `validatorOptions` replace (are not merged with) the global `options`.

```ts
import router from './router';
import routing from '@novice1/routing';

const onerror: routing.ErrorRequestHandler = (err, req, res) => {
  res.status(400).json(err);
};

router.get(
  {
    path: '/override',
    parameters: {
      schema: routeSchema,
      // overrides
      validatorOptions: { stripUnknown: false },
      onerror,
    },
  },
  function (req, res) {
    // ...
  }
);
```

With the typed route helpers, use the `options` and `onerror` settings instead.

## API

- `validatorJoi(config?)`: returns a `routing.RequestHandler` for `router.setValidators()`. `config` is a `ValidatorJoiConfig`: `{ options?, onerror?, schemaKey?, optionsKey? }`.
- `routeValidatorJoi(options?, onerror?)`: shortcut for `validatorJoi({ options, onerror, schemaKey: 'schema' })`.
- `route(settings, ...handlers)` and `withSettings(settings).route<ResBody, Locals>(...handlers)`: typed route helpers.
- Types: `ValidatorJoiSchema`, `ValidatorJoiConfig` and `JoiKind`.

## References

- [joi](https://www.npmjs.com/package/joi)
- [@novice1/routing](https://www.npmjs.com/package/@novice1/routing)

import { validatorJoi } from '../src/index.js';
import routing from '@novice1/routing';
import { expect } from 'chai';

describe('Set validator', function () {
  const router = routing()
    .setValidators(validatorJoi({ options: { stripUnknown: true } }))
    .post(
      {
        path: '/post',
        name: 'Post',
        description: 'Post a comment',
        tags: 'Comments',
      },
      function postToDo(req, res) {
        res.json(req.meta);
      }
    );

  it("should have registered 'post' route with the validator middleware", function () {
    expect(router.stack[0].route?.path).to.equal('/post');

    let type: string = '';
    const layer: unknown = router.stack[0].route?.stack[1];
    if (layer && typeof layer === 'object' && 'type' in layer && typeof layer.type === 'string') {
      type = layer.type;
    }
    expect(type).to.eql('validator');

    expect(router.stack[0].route?.stack[1].name).to.eql('validatorJoiRequestHandler');
  });
});

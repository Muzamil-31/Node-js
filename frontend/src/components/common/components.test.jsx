import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { Button } from './Button'
import { PasswordField } from './Fields'
import { ErrorState, Skeleton, Spinner } from './Feedback'

describe('component accessibility markup', () => {
  it('prevents an in-progress action from submitting again', () => {
    const html = renderToStaticMarkup(<Button loading>Save</Button>)
    expect(html).toContain('aria-busy="true"')
    expect(html).toContain('disabled')
    expect(html).toContain('type="button"')
  })

  it('labels a masked password and associates its validation message', () => {
    const html = renderToStaticMarkup(<PasswordField label="Password" id="example" error="Required" />)
    expect(html).toContain('for="example"')
    expect(html).toContain('type="password"')
    expect(html).toContain('aria-label="Show password"')
    expect(html).toContain('aria-invalid="true"')
    expect(html).toContain('aria-describedby="example-note"')
    expect(html).toContain('id="example-note"')
  })

  it('announces progress and errors and hides decorative skeletons', () => {
    expect(renderToStaticMarkup(<Spinner label="Loading" />)).toContain('role="status"')
    expect(renderToStaticMarkup(<ErrorState title="Failed" />)).toContain('role="alert"')
    expect(renderToStaticMarkup(<Skeleton />)).toContain('aria-hidden="true"')
  })
})

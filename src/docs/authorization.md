
# Authorization Architecture

## Current implementation

The application uses role-based access control.

| Role | Level |
|---|---:|
| client | 1 |
| maintainer | 2 |
| owner | 3 |
| admin | 4 |

Roles control access to protected application routes.

Better Auth Admin Plugin access is restricted to the admin role.

## Future implementation: granular permissions

When application modules require finer access control:

1. Define application resources and actions.
2. Extend the Better Auth access-control statements.
3. Define permissions for each role.
4. Add server-side permission checks to protected operations.
5. Add corresponding UI visibility controls.
6. Test unauthorized access at both API and UI levels.

Official documentation:
https://better-auth.com/docs/plugins/admin

Access-control reference:
https://better-auth.com/docs/concepts/access-control

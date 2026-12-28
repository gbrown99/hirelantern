import { Link } from 'react-router-dom';

import Notice from '../components/Notice';

export default function NotFound() {
  return (
    <Notice title="There's nothing here">
      <Link to="/" className="underline">
        Go to the job board
      </Link>
    </Notice>
  );
}

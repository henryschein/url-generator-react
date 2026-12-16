import React from 'react';

const LinkImportStatus = ({ filledCount, onUndo }) => (
  <div role="status">
    {filledCount > 0 && (
      <span className="form-text">
        Filled in {filledCount} {filledCount === 1 ? 'field' : 'fields'} from your link.{' '}
        <button type="button" className="btn btn-link p-0 align-baseline" style={{ fontSize: 'inherit' }} onClick={onUndo}>
          Undo
        </button>
      </span>
    )}
  </div>
);

export default LinkImportStatus;

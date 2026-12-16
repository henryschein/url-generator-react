import React, { useEffect, useState } from 'react';
import { Modal, Button } from 'react-bootstrap';
import './LinkImportModal.css';

const LinkImportModal = ({ pending, onConfirm, onKeepLink, onCancel }) => {
  // Keep the last details so they don't vanish while the popup fades out
  const [details, setDetails] = useState(pending);
  useEffect(() => {
    if (pending) setDetails(pending);
  }, [pending]);

  const { fields = [], channel, issues = [] } = pending || details || {};
  const canFill = fields.length > 0 || Boolean(channel);

  return (
    <Modal show={Boolean(pending)} onHide={onCancel} centered scrollable className="link-import-modal">
      <Modal.Header closeButton>
        <Modal.Title as="h2">{canFill ? 'Fill in the form from this link?' : "This link can't fill in the form"}</Modal.Title>
      </Modal.Header>

      <Modal.Body>
        {canFill && (
          <dl>
            {fields.map(field => (
              <React.Fragment key={field.name}>
                <dt>{field.label}</dt>
                <dd>
                  {field.display}
                  {field.replaces && <small>Replaces {field.replaces}</small>}
                </dd>
              </React.Fragment>
            ))}
            {channel && (
              <>
                <dt>Channel</dt>
                <dd>{channel.label}</dd>
              </>
            )}
          </dl>
        )}

        {issues.length > 0 && (
          <div className="link-import-issues">
            <h3>Check these</h3>
            <ul>
              {issues.map(issue => <li key={issue}>{issue}</li>)}
            </ul>
          </div>
        )}
      </Modal.Body>

      <Modal.Footer>
        <Button variant="outline-secondary" onClick={onKeepLink}>Use link as is</Button>
        {canFill && <Button variant="primary" onClick={onConfirm}>Fill in form</Button>}
      </Modal.Footer>
    </Modal>
  );
};

export default LinkImportModal;

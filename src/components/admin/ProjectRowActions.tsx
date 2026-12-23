"use client";

import { RecordRowActions, type RecordRowActionsProps } from "@/components/admin/RecordRowActions";
import { deleteProjectAction, moveProjectAction, toggleProjectStatusAction } from "@/server/actions/projects";

const actions = { move: moveProjectAction, toggle: toggleProjectStatusAction, remove: deleteProjectAction };

export function ProjectRowActions(props: RecordRowActionsProps) {
  return (
    <RecordRowActions
      {...props}
      editHref={`/admin/projects/${props.id}`}
      deleteConfirm={`Supprimer définitivement le projet « ${props.title} » ?`}
      actions={actions}
    />
  );
}

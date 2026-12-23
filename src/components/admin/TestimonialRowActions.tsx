"use client";

import { RecordRowActions, type RecordRowActionsProps } from "@/components/admin/RecordRowActions";
import {
  deleteTestimonialAction,
  moveTestimonialAction,
  toggleTestimonialStatusAction,
} from "@/server/actions/testimonials";

const actions = { move: moveTestimonialAction, toggle: toggleTestimonialStatusAction, remove: deleteTestimonialAction };

export function TestimonialRowActions(props: RecordRowActionsProps) {
  return (
    <RecordRowActions
      {...props}
      editHref={`/admin/testimonials/${props.id}`}
      deleteConfirm={`Supprimer définitivement le retour client de « ${props.title} » ?`}
      actions={actions}
    />
  );
}

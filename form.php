<?php
// PHP 8 view: supply $fields from a trusted server-side SDK bridge and optional $errors.
// For PHP postbacks, map $_POST[groupId] arrays to repeated FormData entries before validation.
$esc = static fn(string $value): string => htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
foreach ($fields as $field) {
    if (!$field['visible']) continue;
    $type = $field['type'];
    if (!in_array($type, ['text','email','date','tel','checkbox','textarea','select','radio','checkbox-group','number','url','time','datetime-local','select-multiple','file'], true)) continue;
    $id = $esc($field['id']);
    $title = $esc($field['label']) . ($field['required'] ? ' *' : '');
    $required = $field['required'] ? ' required' : '';
    if ($type === 'radio' || $type === 'checkbox-group') {
        echo "<fieldset><legend>$title</legend>";
        foreach ($field['options'] as $option) {
            $attrs = $type === 'radio' ? "type='radio' name='$id'$required" : "type='checkbox' name='{$id}[]'";
            echo "<label><input $attrs value='" . $esc($option['value']) . "'>" . $esc($option['label']) . "</label>";
        }
        echo '</fieldset>';
    } else {
        echo "<label>$title";
        if ($type === 'select' || $type === 'select-multiple') {
            echo $type === 'select' ? "<select name='$id'$required><option value=''>—</option>" : "<select multiple name='{$id}[]'$required>";
            foreach ($field['options'] as $option) echo "<option value='" . $esc($option['value']) . "'>" . $esc($option['label']) . "</option>";
            echo '</select>';
        } elseif ($type === 'textarea') echo "<textarea name='$id'$required></textarea>";
        else echo "<input type='$type' name='$id'$required>";
        echo '</label>';
    }
    if (isset($errors[$field['id']])) echo '<span role="alert">' . $esc($errors[$field['id']]) . '</span>';
}

